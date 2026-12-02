const express = require('express');
const { db } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { createNotification, logActivity } = require('../utils/helpers');

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
  let query = `
    SELECT inv.*,
           a.appointment_code, a.appointment_date, a.appointment_time, a.consultation_type,
           pu.full_name as patient_name, pu.email as patient_email, pu.phone as patient_phone,
           du.full_name as doctor_name, doc.specialization, dep.name as department_name
    FROM invoices inv
    JOIN appointments a ON inv.appointment_id = a.id
    JOIN patients p ON inv.patient_id = p.id
    JOIN users pu ON p.user_id = pu.id
    JOIN doctors doc ON inv.doctor_id = doc.id
    JOIN users du ON doc.user_id = du.id
    JOIN departments dep ON doc.department_id = dep.id
  `;
  const params = [];

  if (req.user.role === 'patient') {
    const pat = db.prepare('SELECT id FROM patients WHERE user_id = ?').get(req.user.id);
    if (!pat) return res.json({ invoices: [] });
    query += ` WHERE inv.patient_id = ?`;
    params.push(pat.id);
  } else if (req.user.role === 'doctor') {
    const doc = db.prepare('SELECT id FROM doctors WHERE user_id = ?').get(req.user.id);
    if (!doc) return res.json({ invoices: [] });
    query += ` WHERE inv.doctor_id = ?`;
    params.push(doc.id);
  }

  query += ` ORDER BY inv.created_at DESC`;
  const invoices = db.prepare(query).all(...params);
  res.json({ invoices });
});

router.post('/:id/pay', authenticateToken, (req, res) => {
  const inv = db.prepare('SELECT * FROM invoices WHERE id = ?').get(req.params.id);
  if (!inv) return res.status(404).json({ error: 'Invoice not found.' });
  if (inv.payment_status === 'Paid') {
    return res.status(400).json({ error: 'Invoice is already paid.' });
  }

  db.prepare(`
    UPDATE invoices
    SET payment_status = 'Paid', payment_method = 'Simulated Payment (Demo)', paid_at = datetime('now')
    WHERE id = ?
  `).run(inv.id);

  const pat = db.prepare('SELECT user_id FROM patients WHERE id = ?').get(inv.patient_id);
  if (pat) {
    createNotification(pat.user_id, 'Simulated Payment Recorded', `Demo payment for invoice ${inv.invoice_number} ($${inv.amount}) has been marked Paid.`, 'success');
  }
  logActivity(req.user.id, 'INVOICE_PAID_SIMULATED', `Simulated payment for ${inv.invoice_number}`);
  res.json({ message: 'Simulated payment completed.' });
});

router.post('/:id/refund', authenticateToken, authorizeRoles('admin'), (req, res) => {
  db.prepare(`UPDATE invoices SET payment_status = 'Refunded' WHERE id = ?`).run(req.params.id);
  logActivity(req.user.id, 'INVOICE_REFUNDED', `Refunded invoice ID ${req.params.id}`);
  res.json({ message: 'Invoice refunded.' });
});

module.exports = router;
