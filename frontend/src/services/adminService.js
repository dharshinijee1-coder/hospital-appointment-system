import api from './api';

/**
 * Fetch admin dashboard statistics.
 * @returns {Promise<Object>} Admin stats payload
 */
export async function getAdminStats() {
  const res = await api.get('/admin/stats');
  return res.data;
}

/**
 * Fetch all doctors.
 * @returns {Promise<Array>} List of doctors
 */
export async function getDoctors() {
  const res = await api.get('/doctors');
  return res.data.doctors || [];
}

/**
 * Fetch all clinical departments.
 * @returns {Promise<Array>} List of departments
 */
export async function getDepartments() {
  const res = await api.get('/departments');
  return res.data.departments || [];
}

/**
 * Create a new doctor.
 * @param {Object} doctorData Doctor form payload
 * @returns {Promise<Object>} Created doctor response
 */
export async function createDoctor(doctorData) {
  const res = await api.post('/doctors', doctorData);
  return res.data;
}

export async function updateDoctor(id, doctorData) {
  const res = await api.put(`/doctors/${id}`, doctorData);
  return res.data;
}

export async function deleteDoctor(id) {
  const res = await api.delete(`/doctors/${id}`);
  return res.data;
}

/**
 * Fetch all patients.
 * @returns {Promise<Array>} List of patients
 */
export async function getPatients() {
  const res = await api.get('/patients');
  return res.data.patients || [];
}

export async function updatePatient(id, patientData) {
  const res = await api.put(`/patients/${id}`, patientData);
  return res.data;
}

export async function deletePatient(id) {
  const res = await api.delete(`/patients/${id}`);
  return res.data;
}

/**
 * Fetch all appointments.
 * @returns {Promise<Array>} List of appointments
 */
export async function getAppointments() {
  const res = await api.get('/appointments');
  return res.data.appointments || [];
}

/**
 * Update an appointment's status.
 * @param {string|number} id Appointment ID
 * @param {string} status New status
 * @returns {Promise<Object>} Updated appointment response
 */
export async function updateAppointmentStatus(id, status) {
  const res = await api.put(`/appointments/${id}/status`, { status });
  return res.data;
}

/**
 * Fetch all billing invoices.
 * @returns {Promise<Array>} List of invoices
 */
export async function getInvoices() {
  const res = await api.get('/billing');
  return res.data.invoices || [];
}

/**
 * Fetch admin audit logs.
 * @returns {Promise<Array>} List of logs
 */
export async function getAdminLogs() {
  const res = await api.get('/admin/logs');
  return res.data.logs || [];
}

/**
 * Fetch admin system settings.
 * @returns {Promise<Object>} Settings object
 */
export async function getAdminSettings() {
  const res = await api.get('/admin/settings');
  return res.data.settings || {};
}

/**
 * Update admin system settings.
 * @param {Object} settings Updated settings payload
 * @returns {Promise<Object>} Updated settings response
 */
export async function updateAdminSettings(settings) {
  const res = await api.put('/admin/settings', settings);
  return res.data;
}
