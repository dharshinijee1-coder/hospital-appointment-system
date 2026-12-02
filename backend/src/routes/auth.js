const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { db } = require('../config/db');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');
const { createNotification, logActivity } = require('../utils/helpers');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { error: 'Too many authentication attempts, please try again later.' }
});

const uploadDir = path.resolve(process.cwd(), 'uploads/avatars');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `avatar-${req.user.id}-${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new Error('Only JPG, PNG, and WEBP images are allowed'));
    }
    cb(null, true);
  }
});

function buildUserPayload(user) {
  const payload = {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    avatar_url: user.avatar_url
  };
  if (user.role === 'doctor') {
    const doc = db.prepare('SELECT id, department_id, specialization, consultation_fee FROM doctors WHERE user_id = ?').get(user.id);
    if (doc) payload.doctor = doc;
  } else if (user.role === 'patient') {
    const pat = db.prepare('SELECT id, date_of_birth, gender, address, blood_group, emergency_contact FROM patients WHERE user_id = ?').get(user.id);
    if (pat) payload.patient = pat;
  }
  return payload;
}

router.post('/register', authLimiter, (req, res) => {
  const { full_name, email, phone, date_of_birth, gender, address, password, confirm_password } = req.body;

  if (!full_name || !email || !password) {
    return res.status(400).json({ error: 'Full name, email, and password are required.' });
  }
  if (confirm_password !== undefined && password !== confirm_password) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const cleanEmail = email.toLowerCase().trim();

  const uRes = db.prepare(`
    INSERT INTO users (full_name, email, password_hash, role, phone)
    VALUES (?, ?, ?, 'patient', ?)
  `).run(full_name.trim(), cleanEmail, passwordHash, phone || null);

  const userId = Number(uRes.lastInsertRowid);

  db.prepare(`
    INSERT INTO patients (user_id, date_of_birth, gender, address)
    VALUES (?, ?, ?, ?)
  `).run(userId, date_of_birth || null, gender || 'Other', address || null);

  createNotification(userId, 'Welcome to SmartCare', 'Your patient account has been created. You can now book appointments.', 'success');
  logActivity(userId, 'PATIENT_REGISTER', `New patient registered: ${cleanEmail}`);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

  res.status(201).json({ token, user: buildUserPayload(user) });
});

router.post('/login', authLimiter, (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  if (!user.is_active) {
    return res.status(403).json({ error: 'Account is deactivated. Contact administrator.' });
  }

  logActivity(user.id, 'USER_LOGIN', `${user.role} logged in`);
  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: buildUserPayload(user) });
});

router.get('/me', authenticateToken, (req, res) => {
  res.json({ user: buildUserPayload(req.user) });
});

router.put('/profile', authenticateToken, (req, res) => {
  const { full_name, phone, date_of_birth, gender, address, blood_group, emergency_contact } = req.body;

  db.prepare(`
    UPDATE users SET full_name = COALESCE(?, full_name), phone = COALESCE(?, phone), updated_at = datetime('now')
    WHERE id = ?
  `).run(full_name || null, phone || null, req.user.id);

  if (req.user.role === 'patient') {
    db.prepare(`
      UPDATE patients
      SET date_of_birth = COALESCE(?, date_of_birth),
          gender = COALESCE(?, gender),
          address = COALESCE(?, address),
          blood_group = COALESCE(?, blood_group),
          emergency_contact = COALESCE(?, emergency_contact)
      WHERE user_id = ?
    `).run(date_of_birth || null, gender || null, address || null, blood_group || null, emergency_contact || null, req.user.id);
  }

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: buildUserPayload(updated) });
});

router.post('/avatar', authenticateToken, upload.single('avatar'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file uploaded.' });
  }
  const avatarUrl = `/uploads/avatars/${req.file.filename}`;
  db.prepare('UPDATE users SET avatar_url = ? WHERE id = ?').run(avatarUrl, req.user.id);
  res.json({ avatar_url: avatarUrl });
});

module.exports = router;
