const express = require('express');
const { db } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
  if (req.user.role === 'patient') {
    const patient = db.prepare('SELECT id FROM patients WHERE user_id = ?').get(req.user.id);
    if (!patient) return res.json({ prescriptions: [] });
    const prescriptions = db.prepare(`
      SELECT pr.*, a.appointment_code, a.appointment_date, a.appointment_time,
             du.full_name as doctor_name, d.specialization
      FROM prescriptions pr
      JOIN appointments a ON pr.appointment_id = a.id
      JOIN doctors d ON pr.doctor_id = d.id
      JOIN users du ON d.user_id = du.id
      WHERE pr.patient_id = ?
      ORDER BY pr.created_at DESC
    `).all(patient.id);
    return res.json({ prescriptions });
  }

  if (req.user.role === 'doctor') {
    const doctor = db.prepare('SELECT id FROM doctors WHERE user_id = ?').get(req.user.id);
    if (!doctor) return res.json({ prescriptions: [] });
    const prescriptions = db.prepare(`
      SELECT pr.*, a.appointment_code, a.appointment_date, a.appointment_time,
             pu.full_name as patient_name
      FROM prescriptions pr
      JOIN appointments a ON pr.appointment_id = a.id
      JOIN patients p ON pr.patient_id = p.id
      JOIN users pu ON p.user_id = pu.id
      WHERE pr.doctor_id = ?
      ORDER BY pr.created_at DESC
    `).all(doctor.id);
    return res.json({ prescriptions });
  }

  const prescriptions = db.prepare(`
    SELECT pr.*, a.appointment_code, a.appointment_date, a.appointment_time,
           du.full_name as doctor_name, pu.full_name as patient_name
    FROM prescriptions pr
    JOIN appointments a ON pr.appointment_id = a.id
    JOIN doctors d ON pr.doctor_id = d.id
    JOIN users du ON d.user_id = du.id
    JOIN patients p ON pr.patient_id = p.id
    JOIN users pu ON p.user_id = pu.id
    ORDER BY pr.created_at DESC
  `).all();
  res.json({ prescriptions });
});

router.post('/', authenticateToken, authorizeRoles('doctor'), (req, res) => {
  const { appointment_id, diagnosis, medications, instructions } = req.body;
  if (!appointment_id || !diagnosis || !medications) {
    return res.status(400).json({ error: 'appointment_id, diagnosis, and medications are required' });
  }

  const doctor = db.prepare('SELECT id FROM doctors WHERE user_id = ?').get(req.user.id);
  if (!doctor) return res.status(404).json({ error: 'Doctor profile not found' });

  const appt = db.prepare('SELECT * FROM appointments WHERE id = ? AND doctor_id = ?').get(appointment_id, doctor.id);
  if (!appt) return res.status(404).json({ error: 'Appointment not found' });

  const existing = db.prepare('SELECT id FROM prescriptions WHERE appointment_id = ?').get(appointment_id);
  if (existing) {
    db.prepare(`
      UPDATE prescriptions
      SET diagnosis = ?, medications = ?, instructions = ?
      WHERE appointment_id = ?
    `).run(diagnosis, medications, instructions || '', appointment_id);
  } else {
    db.prepare(`
      INSERT INTO prescriptions (appointment_id, doctor_id, patient_id, diagnosis, medications, instructions)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(appointment_id, doctor.id, appt.patient_id, diagnosis, medications, instructions || '');
  }

  res.status(201).json({ message: 'Prescription saved successfully' });
});

module.exports = router;
