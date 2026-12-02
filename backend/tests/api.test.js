const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.DB_PATH = './data/smartcare.db';
const app = require('../src/server');

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });
});

test.after(() => {
  if (server) server.close();
});

test('GET /api/health returns ok', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, 'ok');
});

test('POST /api/auth/login succeeds for seeded patient and rejects bad password', async () => {
  const badRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'patient@smartcare.demo', password: 'wrong' })
  });
  assert.equal(badRes.status, 401);

  const okRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'patient@smartcare.demo', password: 'Patient@123' })
  });
  assert.equal(okRes.status, 200);
  const data = await okRes.json();
  assert.ok(data.token);
  assert.equal(data.user.role, 'patient');
});

test('Appointment booking prevents past dates and double booking', async () => {
  const loginRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'patient@smartcare.demo', password: 'Patient@123' })
  });
  const { token } = await loginRes.json();

  // Past date
  const pastRes = await fetch(`${baseUrl}/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      doctor_id: 1,
      department_id: 1,
      appointment_date: '2020-01-01',
      appointment_time: '09:00',
      reason: 'Checkup'
    })
  });
  assert.equal(pastRes.status, 400);

  // Future date booking
  const futureDate = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
  const slotTime = '11:30';
  const book1 = await fetch(`${baseUrl}/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      doctor_id: 2,
      department_id: 2,
      appointment_date: futureDate,
      appointment_time: slotTime,
      reason: 'Automated test booking'
    })
  });
  assert.equal(book1.status, 201);
  const created = await book1.json();

  // Double booking same doctor/date/time
  const book2 = await fetch(`${baseUrl}/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      doctor_id: 2,
      department_id: 2,
      appointment_date: futureDate,
      appointment_time: slotTime,
      reason: 'Duplicate attempt'
    })
  });
  assert.equal(book2.status, 409);

  // Cleanup: cancel created appointment
  await fetch(`${baseUrl}/appointments/${created.appointment.id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status: 'Cancelled' })
  });
});
