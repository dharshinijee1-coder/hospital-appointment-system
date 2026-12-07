import api from './api';

/**
 * Fetch appointments for the logged-in doctor.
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
 * Fetch patients associated with the doctor.
 * @returns {Promise<Array>} List of patients
 */
export async function getPatients() {
  const res = await api.get('/patients');
  return res.data.patients || [];
}

/**
 * Fetch a doctor's current availability schedule.
 * @param {string|number} doctorId Doctor ID
 * @returns {Promise<Array>} List of availability slots
 */
export async function getDoctorAvailability(doctorId) {
  const res = await api.get(`/doctors/${doctorId}`);
  return res.data.availability || [];
}

/**
 * Update a doctor's availability schedule.
 * @param {string|number} doctorId Doctor ID
 * @param {Object|Array} availability Availability payload
 * @returns {Promise<Object>} Updated availability response
 */
export async function updateDoctorAvailability(doctorId, availability) {
  const res = await api.put(`/doctors/${doctorId}/availability`, { availability });
  return res.data;
}

export async function savePrescription(payload) {
  const res = await api.post('/prescriptions', payload);
  return res.data;
}
