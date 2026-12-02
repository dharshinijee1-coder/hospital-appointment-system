const express = require('express');
const { db } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { logActivity } = require('../utils/helpers');

const router = express.Router();

router.get('/', (req, res) => {
  const departments = db.prepare(`
    SELECT d.*, COUNT(doc.id) as doctor_count
    FROM departments d
    LEFT JOIN doctors doc ON doc.department_id = d.id AND doc.is_available = 1
    GROUP BY d.id
    ORDER BY d.id ASC
  `).all();
  res.json({ departments });
});

router.post('/', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { name, description, icon, consultation_info } = req.body;
  if (!name || !description) {
    return res.status(400).json({ error: 'Name and description are required.' });
  }
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  try {
    const result = db.prepare(`
      INSERT INTO departments (name, slug, description, icon, consultation_info)
      VALUES (?, ?, ?, ?, ?)
    `).run(name.trim(), slug, description.trim(), icon || 'Stethoscope', consultation_info || '');
    logActivity(req.user.id, 'DEPARTMENT_CREATED', `Created department ${name}`);
    const dept = db.prepare('SELECT * FROM departments WHERE id = ?').get(Number(result.lastInsertRowid));
    res.status(201).json({ department: dept });
  } catch (err) {
    res.status(409).json({ error: 'Department already exists.' });
  }
});

router.put('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { name, description, icon, consultation_info } = req.body;
  db.prepare(`
    UPDATE departments
    SET name = COALESCE(?, name),
        description = COALESCE(?, description),
        icon = COALESCE(?, icon),
        consultation_info = COALESCE(?, consultation_info)
    WHERE id = ?
  `).run(name || null, description || null, icon || null, consultation_info || null, req.params.id);
  const dept = db.prepare('SELECT * FROM departments WHERE id = ?').get(req.params.id);
  if (!dept) return res.status(404).json({ error: 'Department not found.' });
  res.json({ department: dept });
});

router.delete('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const docCount = db.prepare('SELECT COUNT(*) as count FROM doctors WHERE department_id = ?').get(req.params.id).count;
  if (docCount > 0) {
    return res.status(400).json({ error: 'Cannot delete department with assigned doctors.' });
  }
  db.prepare('DELETE FROM departments WHERE id = ?').run(req.params.id);
  res.json({ message: 'Department deleted.' });
});

module.exports = router;
