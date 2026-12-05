const express = require('express');
const { db } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, authorizeRoles('admin', 'doctor'), (req, res) => {
  if (req.user.role === 'admin') {
    const patients = db.prepare(`
      SELECT p.*, u.full_name, u.email, u.phone, u.avatar_url, u.created_at as registered_at,
             (SELECT COUNT(*) FROM appointments a WHERE a.patient_id = p.id) as total_appointments
      FROM patients p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.id DESC
    `).all();
    return res.json({ patients });
  }

  // Doctor: only patients who have appointments with this doctor
  const doc = db.prepare('SELECT id FROM doctors WHERE user_id = ?').get(req.user.id);
  if (!doc) return res.json({ patients: [] });

  const patients = db.prepare(`
    SELECT DISTINCT p.*, u.full_name, u.email, u.phone, u.avatar_url,
           (SELECT COUNT(*) FROM appointments a2 WHERE a2.patient_id = p.id AND a2.doctor_id = ?) as total_appointments
    FROM patients p
    JOIN users u ON p.user_id = u.id
    JOIN appointments a ON a.patient_id = p.id
    WHERE a.doctor_id = ?
    ORDER BY u.full_name ASC
  `).all(doc.id, doc.id);

  res.json({ patients });
});

router.put('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id);
  if (!patient) return res.status(404).json({ error: 'Patient not found' });

  const { full_name, email, phone, gender, blood_group, date_of_birth, address, emergency_contact, medical_notes } = req.body;

  if (full_name !== undefined || email !== undefined || phone !== undefined) {
    db.prepare(`
      UPDATE users
      SET full_name = COALESCE(?, full_name),
          email = COALESCE(?, email),
          phone = COALESCE(?, phone)
      WHERE id = ?
    `).run(full_name ?? null, email ?? null, phone ?? null, patient.user_id);
  }

  db.prepare(`
    UPDATE patients
    SET gender = COALESCE(?, gender),
        blood_group = COALESCE(?, blood_group),
        date_of_birth = COALESCE(?, date_of_birth),
        address = COALESCE(?, address),
        emergency_contact = COALESCE(?, emergency_contact),
        medical_notes = COALESCE(?, medical_notes)
    WHERE id = ?
  `).run(
    gender ?? null,
    blood_group ?? null,
    date_of_birth ?? null,
    address ?? null,
    emergency_contact ?? null,
    medical_notes ?? null,
    patient.id
  );

  res.json({ message: 'Patient updated successfully' });
});

router.delete('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id);
  if (!patient) return res.status(404).json({ error: 'Patient not found' });

  db.prepare('DELETE FROM users WHERE id = ?').run(patient.user_id);
  res.json({ message: 'Patient deleted successfully' });
});

module.exports = router;
