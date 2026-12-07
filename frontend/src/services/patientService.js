import api from './api';

/**
 * Fetch appointments for the logged-in patient.
 * @returns {Promise<Array>} List of appointments
 */
export async function getAppointments() {
  const res = await api.get('/appointments');
  return res.data.appointments || [];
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
 * Fetch available doctors in a specific department.
 * @param {string|number} departmentId Department ID
 * @returns {Promise<Array>} List of available doctors
 */
export async function getDoctorsByDepartment(departmentId) {
  const res = await api.get(`/doctors?departmentId=${departmentId}&availableOnly=true`);
  return res.data.doctors || [];
}

/**
 * Fetch available time slots for a doctor on a given date.
 * @param {string|number} doctorId Doctor ID
 * @param {string} date Date string
 * @returns {Promise<Array>} List of available slots
 */
export async function getDoctorSlots(doctorId, date) {
  const res = await api.get(`/doctors/${doctorId}/slots?date=${date}`);
  return res.data.slots || [];
}

/**
 * Book a new appointment.
 * @param {Object} appointmentData Appointment payload
 * @returns {Promise<Object>} Created appointment response
 */
export async function createAppointment(appointmentData) {
  const res = await api.post('/appointments', appointmentData);
  return res.data;
}

/**
 * Cancel an appointment by ID.
 * @param {string|number} id Appointment ID
 * @returns {Promise<Object>} Updated appointment response
 */
export async function cancelAppointment(id) {
  const res = await api.put(`/appointments/${id}/status`, { status: 'Cancelled' });
  return res.data;
}

/**
 * Search doctors by query string.
 * @param {string} search Search query
 * @returns {Promise<Array>} List of matching doctors
 */
export async function searchDoctors(search) {
  const res = await api.get(`/doctors?search=${encodeURIComponent(search)}`);
  return res.data.doctors || [];
}

/**
 * Fetch billing invoices for the logged-in patient.
 * @returns {Promise<Array>} List of invoices
 */
export async function getInvoices() {
  const res = await api.get('/billing');
  return res.data.invoices || [];
}

/**
 * Pay a billing invoice by ID.
 * @param {string|number} id Invoice ID
 * @returns {Promise<Object>} Payment response
 */
export async function payInvoice(id) {
  const res = await api.post(`/billing/${id}/pay`);
  return res.data;
}

/**
 * Update the logged-in patient's profile.
 * @param {Object} profileData Profile form payload
 * @returns {Promise<Object>} Updated profile response
 */
export async function updateProfile(profileData) {
  const res = await api.put('/auth/profile', profileData);
  return res.data;
}

export async function getLiveQueue() {
  const res = await api.get('/appointments/queue/live');
  return res.data.queues || [];
}

export async function getPrescriptions() {
  const res = await api.get('/prescriptions');
  return res.data.prescriptions || [];
}
