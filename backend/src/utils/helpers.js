const { db } = require('../config/db');

function createNotification(userId, title, message, type = 'info') {
  db.prepare(`
    INSERT INTO notifications (user_id, title, message, type)
    VALUES (?, ?, ?, ?)
  `).run(userId, title, message, type);
}

function logActivity(userId, action, details = '') {
  db.prepare(`
    INSERT INTO activity_logs (user_id, action, details)
    VALUES (?, ?, ?)
  `).run(userId || null, action, details);
}

module.exports = { createNotification, logActivity };
