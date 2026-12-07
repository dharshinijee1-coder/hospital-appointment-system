const express = require('express');
const { db } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { createNotification, logActivity } = require('../utils/helpers');

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
  let query = `
    SELECT a.*,
           pu.full_name as patient_name, pu.email as patient_email, pu.phone as patient_phone,
           du.full_name as doctor_name, doc.specialization, doc.consultation_fee,
           dep.name as department_name,
           inv.invoice_number, inv.payment_status, inv.id as invoice_id,
           rev.rating as review_rating
    FROM appointments a
    JOIN patients p ON a.patient_id = p.id
    JOIN users pu ON p.user_id = pu.id
    JOIN doctors doc ON a.doctor_id = doc.id
    JOIN users du ON doc.user_id = du.id
    JOIN departments dep ON a.department_id = dep.id
    LEFT JOIN invoices inv ON inv.appointment_id = a.id
    LEFT JOIN reviews rev ON rev.appointment_id = a.id
  `;
  const params = [];

  if (req.user.role === 'patient') {
    const pat = db.prepare('SELECT id FROM patients WHERE user_id = ?').get(req.user.id);
    if (!pat) return res.json({ appointments: [] });
    query += ` WHERE a.patient_id = ?`;
    params.push(pat.id);
  } else if (req.user.role === 'doctor') {
    const doc = db.prepare('SELECT id FROM doctors WHERE user_id = ?').get(req.user.id);
    if (!doc) return res.json({ appointments: [] });
    query += ` WHERE a.doctor_id = ?`;
    params.push(doc.id);
  }

  query += ` ORDER BY a.appointment_date DESC, a.appointment_time DESC`;
  const appointments = db.prepare(query).all(...params);
  res.json({ appointments });
});

router.post('/', authenticateToken, authorizeRoles('patient', 'admin'), (req, res) => {
  const { doctor_id, department_id, appointment_date, appointment_time, reason, consultation_type, patient_id } = req.body;

  if (!doctor_id || !department_id || !appointment_date || !appointment_time || !reason) {
    return res.status(400).json({ error: 'All appointment fields are required.' });
  }

  const todayStr = new Date().toISOString().split('T')[0];
  if (appointment_date < todayStr) {
    return res.status(400).json({ error: 'Cannot book an appointment in the past.' });
  }

  let targetPatientId = patient_id;
  if (req.user.role === 'patient') {
    const pat = db.prepare('SELECT id FROM patients WHERE user_id = ?').get(req.user.id);
    if (!pat) return res.status(404).json({ error: 'Patient profile not found.' });
    targetPatientId = pat.id;
  }

  const doctor = db.prepare('SELECT doc.*, u.id as doc_user_id, u.full_name as doc_name FROM doctors doc JOIN users u ON doc.user_id = u.id WHERE doc.id = ?').get(doctor_id);
  if (!doctor) return res.status(404).json({ error: 'Doctor not found.' });

  // Double-booking check
  const conflict = db.prepare(`
    SELECT id FROM appointments
    WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ? AND status != 'Cancelled'
  `).get(doctor_id, appointment_date, appointment_time);

  if (conflict) {
    return res.status(409).json({ error: 'This time slot is already booked. Please choose another slot.' });
  }

  const isEmergency = req.body.is_emergency ? 1 : 0;
  const maxTokenRow = db.prepare(`
    SELECT COALESCE(MAX(token_number), 0) as max_token
    FROM appointments
    WHERE doctor_id = ? AND appointment_date = ?
  `).get(doctor_id, appointment_date);
  const tokenNumber = (maxTokenRow?.max_token || 0) + 1;
  const code = `SC-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;

  try {
    const aRes = db.prepare(`
      INSERT INTO appointments (appointment_code, patient_id, doctor_id, department_id, appointment_date, appointment_time, reason, consultation_type, status, is_emergency, token_number)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?)
    `).run(code, targetPatientId, doctor_id, department_id, appointment_date, appointment_time, reason.trim(), consultation_type || 'In-Person', isEmergency, tokenNumber);

    const apptId = Number(aRes.lastInsertRowid);
    const invNum = `INV-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;

    db.prepare(`
      INSERT INTO invoices (invoice_number, appointment_id, patient_id, doctor_id, amount, payment_status)
      VALUES (?, ?, ?, ?, ?, 'Pending')
    `).run(invNum, apptId, targetPatientId, doctor_id, doctor.consultation_fee);

    const patUser = db.prepare('SELECT user_id FROM patients WHERE id = ?').get(targetPatientId);
    if (patUser) {
      createNotification(patUser.user_id, 'Appointment Booked', `Your appointment ${code} with ${doctor.doc_name} on ${appointment_date} at ${appointment_time} is pending confirmation.`, 'info');
    }
    createNotification(doctor.doc_user_id, 'New Appointment Request', `New appointment ${code} requested for ${appointment_date} at ${appointment_time}.`, 'info');
    logActivity(req.user.id, 'APPOINTMENT_BOOKED', `Booked ${code} for ${appointment_date} ${appointment_time}`);

    const created = db.prepare('SELECT * FROM appointments WHERE id = ?').get(apptId);
    res.status(201).json({ appointment: created, invoice_number: invNum });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Slot was just booked by another patient.' });
    }
    res.status(500).json({ error: 'Failed to create appointment.' });
  }
});

router.put('/:id/reschedule', authenticateToken, (req, res) => {
  const { appointment_date, appointment_time } = req.body;
  const appt = db.prepare('SELECT * FROM appointments WHERE id = ?').get(req.params.id);
  if (!appt) return res.status(404).json({ error: 'Appointment not found.' });

  const todayStr = new Date().toISOString().split('T')[0];
  if (!appointment_date || appointment_date < todayStr || !appointment_time) {
    return res.status(400).json({ error: 'Valid future date and time are required.' });
  }

  const conflict = db.prepare(`
    SELECT id FROM appointments
    WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ? AND status != 'Cancelled' AND id != ?
  `).get(appt.doctor_id, appointment_date, appointment_time, appt.id);

  if (conflict) {
    return res.status(409).json({ error: 'Selected slot is already booked.' });
  }

  db.prepare(`
    UPDATE appointments
    SET appointment_date = ?, appointment_time = ?, status = 'Pending', updated_at = datetime('now')
    WHERE id = ?
  `).run(appointment_date, appointment_time, appt.id);

  const pat = db.prepare('SELECT user_id FROM patients WHERE id = ?').get(appt.patient_id);
  if (pat) {
    createNotification(pat.user_id, 'Appointment Rescheduled', `Appointment ${appt.appointment_code} moved to ${appointment_date} at ${appointment_time}.`, 'info');
  }
  logActivity(req.user.id, 'APPOINTMENT_RESCHEDULED', `Rescheduled ${appt.appointment_code}`);
  res.json({ message: 'Appointment rescheduled.' });
});

router.put('/:id/status', authenticateToken, (req, res) => {
  const { status, notes } = req.body;
  const valid = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
  if (!valid.includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  const appt = db.prepare('SELECT * FROM appointments WHERE id = ?').get(req.params.id);
  if (!appt) return res.status(404).json({ error: 'Appointment not found.' });

  if (req.user.role === 'patient' && status !== 'Cancelled') {
    return res.status(403).json({ error: 'Patients can only cancel appointments.' });
  }

  db.prepare(`
    UPDATE appointments SET status = ?, notes = COALESCE(?, notes), updated_at = datetime('now') WHERE id = ?
  `).run(status, notes || null, appt.id);

  if (status === 'Cancelled') {
    db.prepare(`UPDATE invoices SET payment_status = 'Refunded' WHERE appointment_id = ? AND payment_status = 'Paid'`).run(appt.id);
  }

  const pat = db.prepare('SELECT user_id FROM patients WHERE id = ?').get(appt.patient_id);
  if (pat) {
    createNotification(pat.user_id, `Appointment ${status}`, `Your appointment ${appt.appointment_code} is now ${status}.`, status === 'Cancelled' ? 'warning' : 'success');
  }
  logActivity(req.user.id, 'APPOINTMENT_STATUS', `Appointment ${appt.appointment_code} -> ${status}`);
  res.json({ message: `Appointment marked as ${status}.` });
});

router.post('/:id/review', authenticateToken, authorizeRoles('patient'), (req, res) => {
  const { rating, comment } = req.body;
  const appt = db.prepare('SELECT * FROM appointments WHERE id = ?').get(req.params.id);
  if (!appt || appt.status !== 'Completed') {
    return res.status(400).json({ error: 'You can only review completed appointments.' });
  }
  const pat = db.prepare('SELECT id FROM patients WHERE user_id = ?').get(req.user.id);
  if (!pat || pat.id !== appt.patient_id) {
    return res.status(403).json({ error: 'Unauthorized.' });
  }
  try {
    db.prepare(`
      INSERT INTO reviews (appointment_id, patient_id, doctor_id, rating, comment)
      VALUES (?, ?, ?, ?, ?)
    `).run(appt.id, pat.id, appt.doctor_id, Number(rating), comment || '');
    res.status(201).json({ message: 'Review submitted.' });
  } catch (err) {
    res.status(409).json({ error: 'You have already reviewed this appointment.' });
  }
});

router.get('/queue/live', authenticateToken, (req, res) => {
  const patient = db.prepare('SELECT id FROM patients WHERE user_id = ?').get(req.user.id);
  if (!patient) return res.json({ queues: [] });

  const myUpcoming = db.prepare(`
    SELECT a.*, du.full_name as doctor_name, dept.name as department_name
    FROM appointments a
    JOIN doctors d ON a.doctor_id = d.id
    JOIN users du ON d.user_id = du.id
    JOIN departments dept ON a.department_id = dept.id
    WHERE a.patient_id = ? AND a.status IN ('Pending', 'Confirmed')
    ORDER BY a.appointment_date ASC, a.token_number ASC
  `).all(patient.id);

  const queues = myUpcoming.map((appt) => {
    const completedCount = db.prepare(`
      SELECT COUNT(*) as cnt FROM appointments
      WHERE doctor_id = ? AND appointment_date = ? AND status = 'Completed'
    `).get(appt.doctor_id, appt.appointment_date).cnt;

    const aheadCount = db.prepare(`
      SELECT COUNT(*) as cnt FROM appointments
      WHERE doctor_id = ? AND appointment_date = ? AND status IN ('Pending', 'Confirmed')
        AND (is_emergency > ? OR (is_emergency = ? AND token_number < ?))
    `).get(appt.doctor_id, appt.appointment_date, appt.is_emergency || 0, appt.is_emergency || 0, appt.token_number || 0).cnt;

    return {
      appointment_id: appt.id,
      appointment_code: appt.appointment_code,
      doctor_name: appt.doctor_name,
      department_name: appt.department_name,
      appointment_date: appt.appointment_date,
      appointment_time: appt.appointment_time,
      status: appt.status,
      is_emergency: Boolean(appt.is_emergency),
      my_token: appt.token_number || 1,
      current_serving_token: completedCount + 1,
      patients_ahead: aheadCount,
    };
  });

  res.json({ queues });
});

module.exports = router;
