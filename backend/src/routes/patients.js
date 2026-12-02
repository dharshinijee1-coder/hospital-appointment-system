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

module.exports = router;
