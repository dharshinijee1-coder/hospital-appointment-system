const express = require('express');
const bcrypt = require('bcryptjs');
const { db } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { logActivity } = require('../utils/helpers');

const router = express.Router();

router.get('/', (req, res) => {
  const { search, departmentId, maxFee, availableOnly } = req.query;
  let query = `
    SELECT doc.*, u.full_name, u.email, u.phone, u.avatar_url,
           dep.name as department_name,
           ROUND(AVG(r.rating), 1) as avg_rating,
           COUNT(DISTINCT r.id) as review_count
    FROM doctors doc
    JOIN users u ON doc.user_id = u.id
    JOIN departments dep ON doc.department_id = dep.id
    LEFT JOIN reviews r ON r.doctor_id = doc.id
    WHERE u.is_active = 1
  `;
  const params = [];

  if (search) {
    query += ` AND (u.full_name LIKE ? OR doc.specialization LIKE ? OR dep.name LIKE ?)`;
    const s = `%${search}%`;
    params.push(s, s, s);
  }
  if (departmentId) {
    query += ` AND doc.department_id = ?`;
    params.push(Number(departmentId));
  }
  if (maxFee) {
    query += ` AND doc.consultation_fee <= ?`;
    params.push(Number(maxFee));
  }
  if (availableOnly === 'true') {
    query += ` AND doc.is_available = 1`;
  }

  query += ` GROUP BY doc.id ORDER BY doc.id ASC`;
  const doctors = db.prepare(query).all(...params);
  res.json({ doctors });
});

router.get('/:id', (req, res) => {
  const doctor = db.prepare(`
    SELECT doc.*, u.full_name, u.email, u.phone, u.avatar_url,
           dep.name as department_name,
           ROUND(AVG(r.rating), 1) as avg_rating,
           COUNT(DISTINCT r.id) as review_count
    FROM doctors doc
    JOIN users u ON doc.user_id = u.id
    JOIN departments dep ON doc.department_id = dep.id
    LEFT JOIN reviews r ON r.doctor_id = doc.id
    WHERE doc.id = ?
    GROUP BY doc.id
  `).get(req.params.id);

  if (!doctor) return res.status(404).json({ error: 'Doctor not found.' });

  const availability = db.prepare('SELECT * FROM doctor_availability WHERE doctor_id = ? AND is_active = 1').all(doctor.id);
  const reviews = db.prepare(`
    SELECT r.*, u.full_name as patient_name
    FROM reviews r
    JOIN patients p ON r.patient_id = p.id
    JOIN users u ON p.user_id = u.id
    WHERE r.doctor_id = ?
    ORDER BY r.created_at DESC
    LIMIT 10
  `).all(doctor.id);

  res.json({ doctor, availability, reviews });
});

router.get('/:id/slots', (req, res) => {
  const { date } = req.query;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Valid date (YYYY-MM-DD) is required.' });
  }

  const todayStr = new Date().toISOString().split('T')[0];
  if (date < todayStr) {
    return res.json({ slots: [], message: 'Cannot book appointments in the past.' });
  }

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfWeek = dayNames[new Date(`${date}T00:00:00`).getDay()];

  const blocks = db.prepare(`
    SELECT * FROM doctor_availability
    WHERE doctor_id = ? AND day_of_week = ? AND is_active = 1
  `).all(req.params.id, dayOfWeek);

  if (blocks.length === 0) {
    return res.json({ slots: [] });
  }

  const booked = db.prepare(`
    SELECT appointment_time FROM appointments
    WHERE doctor_id = ? AND appointment_date = ? AND status != 'Cancelled'
  `).all(req.params.id, date).map((b) => b.appointment_time);

  const now = new Date();
  const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const slots = [];
  blocks.forEach((block) => {
    let [h, m] = block.start_time.split(':').map(Number);
    const [endH, endM] = block.end_time.split(':').map(Number);
    const endTotal = endH * 60 + endM;
    const step = block.slot_duration_minutes || 30;

    while (h * 60 + m < endTotal) {
      const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const isPastToday = date === todayStr && timeStr <= currentHHMM;
      if (!booked.includes(timeStr) && !isPastToday) {
        slots.push(timeStr);
      }
      m += step;
      if (m >= 60) {
        h += Math.floor(m / 60);
        m = m % 60;
      }
    }
  });

  res.json({ slots });
});

router.post('/', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { full_name, email, phone, password, department_id, specialization, qualifications, experience_years, consultation_fee, bio } = req.body;
  if (!full_name || !email || !department_id || !specialization || !qualifications) {
    return res.status(400).json({ error: 'Missing required doctor fields.' });
  }
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
  if (existing) return res.status(409).json({ error: 'Email already in use.' });

  const hash = bcrypt.hashSync(password || 'Doctor@123', 10);
  const uRes = db.prepare(`
    INSERT INTO users (full_name, email, password_hash, role, phone)
    VALUES (?, ?, ?, 'doctor', ?)
  `).run(full_name.trim(), email.toLowerCase().trim(), hash, phone || null);

  const userId = Number(uRes.lastInsertRowid);
  const dRes = db.prepare(`
    INSERT INTO doctors (user_id, department_id, specialization, qualifications, experience_years, consultation_fee, bio)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(userId, Number(department_id), specialization, qualifications, Number(experience_years || 1), Number(consultation_fee || 100), bio || '');

  const doctorId = Number(dRes.lastInsertRowid);
  const insertAvail = db.prepare('INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes) VALUES (?, ?, ?, ?, 30)');
  ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].forEach((day) => {
    insertAvail.run(doctorId, day, '09:00', '13:00');
    insertAvail.run(doctorId, day, '14:00', '17:00');
  });

  logActivity(req.user.id, 'DOCTOR_CREATED', `Added doctor ${full_name}`);
  res.status(201).json({ id: doctorId, message: 'Doctor created successfully.' });
});

router.put('/:id', authenticateToken, authorizeRoles('admin', 'doctor'), (req, res) => {
  const { specialization, qualifications, experience_years, consultation_fee, bio, is_available, full_name, phone } = req.body;
  const doc = db.prepare('SELECT * FROM doctors WHERE id = ?').get(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Doctor not found.' });

  if (req.user.role === 'doctor' && doc.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Cannot edit another doctor profile.' });
  }

  db.prepare(`
    UPDATE doctors
    SET specialization = COALESCE(?, specialization),
        qualifications = COALESCE(?, qualifications),
        experience_years = COALESCE(?, experience_years),
        consultation_fee = COALESCE(?, consultation_fee),
        bio = COALESCE(?, bio),
        is_available = COALESCE(?, is_available)
    WHERE id = ?
  `).run(specialization ?? null, qualifications ?? null, experience_years ?? null, consultation_fee ?? null, bio ?? null, is_available ?? null, doc.id);

  if (full_name || phone) {
    db.prepare('UPDATE users SET full_name = COALESCE(?, full_name), phone = COALESCE(?, phone) WHERE id = ?')
      .run(full_name ?? null, phone ?? null, doc.user_id);
  }

  res.json({ message: 'Doctor updated.' });
});

router.put('/:id/availability', authenticateToken, authorizeRoles('admin', 'doctor'), (req, res) => {
  const { availability } = req.body; // array of { day_of_week, start_time, end_time, slot_duration_minutes }
  const doc = db.prepare('SELECT * FROM doctors WHERE id = ?').get(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Doctor not found.' });
  if (req.user.role === 'doctor' && doc.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Unauthorized.' });
  }

  db.prepare('DELETE FROM doctor_availability WHERE doctor_id = ?').run(doc.id);
  const insert = db.prepare(`
    INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes)
    VALUES (?, ?, ?, ?, ?)
  `);
  (availability || []).forEach((slot) => {
    insert.run(doc.id, slot.day_of_week, slot.start_time, slot.end_time, slot.slot_duration_minutes || 30);
  });

  res.json({ message: 'Availability updated.' });
});

router.delete('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const doc = db.prepare('SELECT user_id FROM doctors WHERE id = ?').get(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Doctor not found.' });
  db.prepare('UPDATE users SET is_active = 0 WHERE id = ?').run(doc.user_id);
  logActivity(req.user.id, 'DOCTOR_DEACTIVATED', `Deactivated doctor ID ${req.params.id}`);
  res.json({ message: 'Doctor deactivated.' });
});

module.exports = router;
