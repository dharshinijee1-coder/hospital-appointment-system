const express = require('express');
const { db } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const totalPatients = db.prepare('SELECT COUNT(*) as count FROM patients').get().count;
  const totalDoctors = db.prepare('SELECT COUNT(*) as count FROM doctors doc JOIN users u ON doc.user_id = u.id WHERE u.is_active = 1').get().count;
  const todaysAppointments = db.prepare('SELECT COUNT(*) as count FROM appointments WHERE appointment_date = ?').get(todayStr).count;
  const pendingAppointments = db.prepare("SELECT COUNT(*) as count FROM appointments WHERE status = 'Pending'").get().count;
  const completedAppointments = db.prepare("SELECT COUNT(*) as count FROM appointments WHERE status = 'Completed'").get().count;
  const totalRevenue = db.prepare("SELECT COALESCE(SUM(amount), 0) as total FROM invoices WHERE payment_status = 'Paid'").get().total;

  const appointmentsByDept = db.prepare(`
    SELECT dep.name, COUNT(a.id) as count
    FROM departments dep
    LEFT JOIN appointments a ON a.department_id = dep.id
    GROUP BY dep.id
    ORDER BY count DESC
  `).all();

  const appointmentsByStatus = db.prepare(`
    SELECT status as name, COUNT(*) as value
    FROM appointments
    GROUP BY status
  `).all();

  const dailyTrend = db.prepare(`
    SELECT appointment_date as date, COUNT(*) as count
    FROM appointments
    GROUP BY appointment_date
    ORDER BY appointment_date ASC
    LIMIT 14
  `).all();

  const doctorStats = db.prepare(`
    SELECT u.full_name as name, dep.name as department, COUNT(a.id) as appointments,
           COALESCE(SUM(CASE WHEN inv.payment_status = 'Paid' THEN inv.amount ELSE 0 END), 0) as revenue
    FROM doctors doc
    JOIN users u ON doc.user_id = u.id
    JOIN departments dep ON doc.department_id = dep.id
    LEFT JOIN appointments a ON a.doctor_id = doc.id
    LEFT JOIN invoices inv ON inv.appointment_id = a.id
    GROUP BY doc.id
    ORDER BY appointments DESC
  `).all();

  const monthlyTrend = db.prepare(`
    SELECT substr(appointment_date, 1, 7) as month, COUNT(*) as count
    FROM appointments
    GROUP BY substr(appointment_date, 1, 7)
    ORDER BY month ASC
    LIMIT 12
  `).all();

  const recentPatients = db.prepare(`
    SELECT p.id, u.full_name, u.email, u.created_at, p.gender
    FROM patients p
    JOIN users u ON p.user_id = u.id
    ORDER BY p.id DESC
    LIMIT 5
  `).all();

  res.json({
    kpis: {
      totalPatients,
      totalDoctors,
      todaysAppointments,
      pendingAppointments,
      completedAppointments,
      totalRevenue
    },
    charts: {
      appointmentsByDept,
      appointmentsByStatus,
      dailyTrend,
      monthlyTrend,
      doctorStats
    },
    recentPatients
  });
});

router.get('/logs', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const logs = db.prepare(`
    SELECT l.*, u.full_name, u.role
    FROM activity_logs l
    LEFT JOIN users u ON l.user_id = u.id
    ORDER BY l.created_at DESC
    LIMIT 100
  `).all();
  res.json({ logs });
});

router.get('/settings', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const rows = db.prepare('SELECT key, value FROM system_settings').all();
  const settings = {};
  rows.forEach((r) => { settings[r.key] = r.value; });
  res.json({ settings });
});

router.put('/settings', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const upsert = db.prepare(`
    INSERT INTO system_settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
  Object.entries(req.body || {}).forEach(([k, v]) => {
    upsert.run(k, String(v));
  });
  res.json({ message: 'Settings updated.' });
});

module.exports = router;
