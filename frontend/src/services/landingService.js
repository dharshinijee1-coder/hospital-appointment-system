import api from './api';

/**
 * Fetch all clinical departments.
 * @returns {Promise<Array>} List of departments
 */
export async function getDepartments() {
  const res = await api.get('/departments');
  return res.data.departments || [];
}

/**
 * Fetch available doctors, optionally limited to a count.
 * @param {number} [limit=6] Maximum number of doctors to return
 * @returns {Promise<Array>} List of available doctors
 */
export async function getAvailableDoctors(limit = 6) {
  const res = await api.get('/doctors?availableOnly=true');
  const doctors = res.data.doctors || [];
  return limit ? doctors.slice(0, limit) : doctors;
}
