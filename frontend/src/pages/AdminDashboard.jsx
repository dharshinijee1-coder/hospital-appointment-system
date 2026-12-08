import { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  getAdminStats,
  getDoctors,
  getDepartments,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getPatients,
  updatePatient,
  deletePatient,
  getAppointments,
  updateAppointmentStatus,
  getInvoices,
  getAdminLogs,
  getAdminSettings,
  updateAdminSettings,
} from '../services/adminService';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate } from '../utils/format';
import {
  LayoutDashboard, Users, UserCog, Calendar, Building2,
  Receipt, BarChart3, Settings, Activity, Plus
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, LineChart, Line, CartesianGrid
} from 'recharts';

const menuItems = [
  { label: 'Overview', path: '/admin', icon: LayoutDashboard },
  { label: 'Doctors', path: '/admin/doctors', icon: UserCog },
  { label: 'Patients', path: '/admin/patients', icon: Users },
  { label: 'Appointments', path: '/admin/appointments', icon: Calendar },
  { label: 'Departments', path: '/admin/departments', icon: Building2 },
  { label: 'Billing', path: '/admin/billing', icon: Receipt },
  { label: 'Reports', path: '/admin/reports', icon: BarChart3 },
  { label: 'Activity Logs', path: '/admin/logs', icon: Activity },
  { label: 'Settings', path: '/admin/settings', icon: Settings }
];

const COLORS = ['#6B3FA0', '#8E44AD', '#C084FC', '#F59E0B', '#EF4444'];

function AdminOverview() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getAdminStats().then(setData).catch(() => {});
  }, []);

  if (!data) {
    return <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="h-28 bg-white dark:bg-slate-900 rounded-2xl animate-pulse" />)}</div>;
  }

  const { kpis, charts, recentPatients } = data;
  const cards = [
    { label: 'Total Patients', value: kpis.totalPatients, color: 'text-[#6B3FA0]' },
    { label: 'Total Doctors', value: kpis.totalDoctors, color: 'text-[#8E44AD]' },
    { label: "Today's Appointments", value: kpis.todaysAppointments, color: 'text-sky-600' },
    { label: 'Pending Appointments', value: kpis.pendingAppointments, color: 'text-amber-600' },
    { label: 'Completed Appointments', value: kpis.completedAppointments, color: 'text-emerald-600' },
    { label: 'Total Revenue (Paid)', value: `₹${kpis.totalRevenue}`, color: 'text-[#6B3FA0]' }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <p className="text-xs font-medium text-slate-500">{c.label}</p>
            <p className={`text-2xl font-bold mt-1 ${c.color}`}>{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <h3 className="font-semibold text-sm mb-4">Appointments by Department</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.appointmentsByDept}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#6B3FA0" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <h3 className="font-semibold text-sm mb-4">Appointment Status Breakdown</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={charts.appointmentsByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {charts.appointmentsByStatus.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-sm">Recent Patient Registrations</h3>
          <Link to="/admin/patients" className="text-xs text-[#8E44AD] font-semibold hover:underline">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2">Name</th>
                <th className="py-2">Email</th>
                <th className="py-2">Gender</th>
                <th className="py-2">Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentPatients.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 font-medium">{p.full_name}</td>
                  <td className="py-2.5 text-slate-500">{p.email}</td>
                  <td className="py-2.5">{p.gender || '-'}</td>
                  <td className="py-2.5 text-slate-500 text-xs">{formatDate(p.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', department_id: '', specialization: '', qualifications: '', experience_years: 5, consultation_fee: 120 });
  const { addToast } = useToast();

  const load = () => {
    getDoctors().then(setDoctors);
    getDepartments().then(setDepartments);
  };
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      if (editingDoctor) {
        await updateDoctor(editingDoctor.id, form);
        addToast('Doctor updated successfully', 'success');
      } else {
        await createDoctor(form);
        addToast('Doctor added successfully', 'success');
      }
      setShowModal(false);
      setEditingDoctor(null);
      load();
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to save doctor', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-lg">Manage Doctors ({doctors.length})</h2>
        <button onClick={() => { setEditingDoctor(null); setForm({ full_name: '', email: '', phone: '', department_id: '', specialization: '', qualifications: '', experience_years: 5, consultation_fee: 120 }); setShowModal(true); }} className="px-4 py-2 bg-[#6B3FA0] text-white rounded-xl text-sm font-semibold flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add Doctor
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500">
            <tr>
              <th className="p-3.5">Doctor</th>
              <th className="p-3.5">Department</th>
              <th className="p-3.5">Specialization</th>
              <th className="p-3.5">Fee</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {doctors.map((d) => (
              <tr key={d.id}>
                <td className="p-3.5 font-medium">{d.full_name}<div className="text-xs text-slate-400">{d.email}</div></td>
                <td className="p-3.5">{d.department_name}</td>
                <td className="p-3.5">{d.specialization}</td>
                <td className="p-3.5 font-semibold">₹{d.consultation_fee}</td>
                <td className="p-3.5">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${d.is_available ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {d.is_available ? 'Available' : 'Unavailable'}
                  </span>
                </td>
                <td className="p-3.5 space-x-2">
                  <button
                    onClick={() => {
                      setEditingDoctor(d);
                      setForm({
                        full_name: d.full_name || '',
                        email: d.email || '',
                        department_id: d.department_id || '',
                        specialization: d.specialization || '',
                        qualifications: d.qualifications || '',
                        consultation_fee: d.consultation_fee ?? 100,
                      });
                      setShowModal(true);
                    }}
                    className="text-xs text-sky-600 font-semibold hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteTarget(d)}
                    className="text-xs text-rose-600 font-semibold hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-lg">{editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <input required placeholder="Full Name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
              <select required value={form.department_id} onChange={(e) => setForm({ ...form, department_id: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm">
                <option value="">Select Department</option>
                {departments.map((dep) => <option key={dep.id} value={dep.id}>{dep.name}</option>)}
              </select>
              <input required placeholder="Specialization" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
              <input required placeholder="Qualifications (e.g., MD)" value={form.qualifications} onChange={(e) => setForm({ ...form, qualifications: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
              <input type="number" placeholder="Consultation Fee (₹)" value={form.consultation_fee} onChange={(e) => setForm({ ...form, consultation_fee: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl border text-sm">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#6B3FA0] text-white text-sm font-semibold">Save Doctor</button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Doctor"
        message={deleteTarget ? `Are you sure you want to delete ${deleteTarget.full_name}?` : ''}
        confirmText="Delete"
        onConfirm={async () => {
          const target = deleteTarget;
          setDeleteTarget(null);
          if (target) {
            await deleteDoctor(target.id);
            addToast('Doctor deleted', 'success');
            load();
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function AdminPatients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [editingPatient, setEditingPatient] = useState(null);
  const [patientForm, setPatientForm] = useState({ full_name: '', email: '', phone: '', gender: '', blood_group: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { addToast } = useToast();

  const load = () => getPatients().then(setPatients);
  useEffect(() => {
    load();
  }, []);

  const handleSavePatient = async (e) => {
    e.preventDefault();
    try {
      await updatePatient(editingPatient.id, patientForm);
      addToast('Patient updated successfully', 'success');
      setEditingPatient(null);
      load();
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to update patient', 'error');
    }
  };

  const filtered = patients.filter((p) => p.full_name.toLowerCase().includes(search.toLowerCase()) || p.email.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h2 className="font-bold text-lg">Patients ({filtered.length})</h2>
        <input
          placeholder="Search patients..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm w-64"
        />
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500">
            <tr>
              <th className="p-3.5">Patient</th>
              <th className="p-3.5">Phone</th>
              <th className="p-3.5">Gender</th>
              <th className="p-3.5">Blood Group</th>
              <th className="p-3.5">Appointments</th>
              <th className="p-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((p) => (
              <tr key={p.id}>
                <td className="p-3.5 font-medium">{p.full_name}<div className="text-xs text-slate-400">{p.email}</div></td>
                <td className="p-3.5">{p.phone || '-'}</td>
                <td className="p-3.5">{p.gender || '-'}</td>
                <td className="p-3.5">{p.blood_group || '-'}</td>
                <td className="p-3.5 font-semibold">{p.total_appointments}</td>
                <td className="p-3.5 space-x-2">
                  <button
                    onClick={() => {
                      setEditingPatient(p);
                      setPatientForm({
                        full_name: p.full_name || '',
                        email: p.email || '',
                        phone: p.phone || '',
                        gender: p.gender || '',
                        blood_group: p.blood_group || '',
                      });
                    }}
                    className="text-xs text-sky-600 font-semibold hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteTarget(p)}
                    className="text-xs text-rose-600 font-semibold hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingPatient && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-lg">Edit Patient</h3>
            <form onSubmit={handleSavePatient} className="space-y-3">
              <input required placeholder="Full Name" value={patientForm.full_name} onChange={(e) => setPatientForm({ ...patientForm, full_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
              <input required type="email" placeholder="Email" value={patientForm.email} onChange={(e) => setPatientForm({ ...patientForm, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
              <input placeholder="Phone" value={patientForm.phone} onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
              <input placeholder="Gender" value={patientForm.gender} onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
              <input placeholder="Blood Group" value={patientForm.blood_group} onChange={(e) => setPatientForm({ ...patientForm, blood_group: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingPatient(null)} className="px-4 py-2 rounded-xl border text-sm">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#6B3FA0] text-white text-sm font-semibold">Save Patient</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Patient"
        message={deleteTarget ? `Are you sure you want to delete ${deleteTarget.full_name}?` : ''}
        confirmText="Delete"
        onConfirm={async () => {
          const target = deleteTarget;
          setDeleteTarget(null);
          if (target) {
            await deletePatient(target.id);
            addToast('Patient deleted', 'success');
            load();
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function AdminAppointments() {
  const { t } = useLanguage();
  const [appointments, setAppointments] = useState([]);
  const [pendingAction, setPendingAction] = useState(null);
  const { addToast } = useToast();
  const load = () => getAppointments().then(setAppointments);
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await updateAppointmentStatus(id, status);
    addToast(`Appointment ${status}`, 'success');
    load();
  };

  return (
    <div className="space-y-4">
      <h2 className="font-bold text-lg">All Appointments ({appointments.length})</h2>
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500">
            <tr>
              <th className="p-3.5">{t('Code')}</th>
              <th className="p-3.5">{t('Patient')}</th>
              <th className="p-3.5">{t('Doctor')}</th>
              <th className="p-3.5">{t('Date & Time')}</th>
              <th className="p-3.5">{t('Status')}</th>
              <th className="p-3.5">{t('Actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {appointments.map((a) => (
              <tr key={a.id}>
                <td className="p-3.5 font-mono text-xs font-semibold">{a.appointment_code}</td>
                <td className="p-3.5">{a.patient_name}</td>
                <td className="p-3.5">{a.doctor_name}<div className="text-xs text-slate-400">{a.department_name}</div></td>
                <td className="p-3.5">{formatDate(a.appointment_date)} • {a.appointment_time}</td>
                <td className="p-3.5">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    a.status === 'Confirmed' ? 'bg-sky-100 text-sky-700' :
                    a.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                    a.status === 'Cancelled' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                  }`}>{a.status}</span>
                </td>
                <td className="p-3.5 space-x-2">
                  {a.status === 'Pending' && <button onClick={() => setPendingAction({ appointment: a, status: 'Confirmed' })} className="text-xs text-sky-600 font-semibold hover:underline">Confirm</button>}
                  {a.status !== 'Completed' && a.status !== 'Cancelled' && <button onClick={() => setPendingAction({ appointment: a, status: 'Cancelled' })} className="text-xs text-rose-600 font-semibold hover:underline">Cancel</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={pendingAction?.status === 'Cancelled' ? 'Cancel Appointment' : 'Confirm Appointment'}
        message={
          pendingAction
            ? `${pendingAction.status === 'Cancelled' ? 'Are you sure you want to cancel' : 'Confirm'} appointment for ${pendingAction.appointment.patient_name} with ${pendingAction.appointment.doctor_name} on ${formatDate(pendingAction.appointment.appointment_date)} at ${pendingAction.appointment.appointment_time}?`
            : ''
        }
        confirmText={pendingAction?.status === 'Cancelled' ? 'Yes, Cancel' : 'Confirm'}
        onConfirm={async () => {
          const action = pendingAction;
          setPendingAction(null);
          if (action) await updateStatus(action.appointment.id, action.status);
        }}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}

function AdminDepartments() {
  const [departments, setDepartments] = useState([]);
  useEffect(() => { getDepartments().then(setDepartments); }, []);
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {departments.map((d) => (
        <div key={d.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
          <h3 className="font-bold text-[#6B3FA0] dark:text-sky-300">{d.name}</h3>
          <p className="text-xs text-slate-500 mt-1">{d.description}</p>
          <p className="text-xs font-semibold text-[#8E44AD] mt-3">{d.doctor_count} Doctors</p>
        </div>
      ))}
    </div>
  );
}

function AdminBilling() {
  const [invoices, setInvoices] = useState([]);
  useEffect(() => { getInvoices().then(setInvoices); }, []);
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500">
          <tr>
            <th className="p-3.5">Invoice #</th>
            <th className="p-3.5">Patient</th>
            <th className="p-3.5">Doctor</th>
            <th className="p-3.5">Amount</th>
            <th className="p-3.5">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {invoices.map((inv) => (
            <tr key={inv.id}>
              <td className="p-3.5 font-mono text-xs font-semibold">{inv.invoice_number}</td>
              <td className="p-3.5">{inv.patient_name}</td>
              <td className="p-3.5">{inv.doctor_name}</td>
              <td className="p-3.5 font-semibold">₹{inv.amount}</td>
              <td className="p-3.5">
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  inv.payment_status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                  inv.payment_status === 'Refunded' ? 'bg-slate-100 text-slate-600' : 'bg-amber-100 text-amber-700'
                }`}>{inv.payment_status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AdminReports() {
  const { t } = useLanguage();
  const [data, setData] = useState(null);
  useEffect(() => { getAdminStats().then(setData); }, []);

  const exportCSV = () => {
    if (!data) return;
    const rows = [['Doctor', 'Department', 'Appointments', 'Revenue'], ...data.charts.doctorStats.map((d) => [d.name, d.department, d.appointments, d.revenue])];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smartcare-doctor-report.csv';
    a.click();
  };

  if (!data) return <p className="text-sm text-slate-500">Loading reports...</p>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-lg">{t('Hospital Analytics & Reports')}</h2>
        <button onClick={exportCSV} className="px-4 py-2 bg-[#8E44AD] text-white rounded-xl text-sm font-semibold">
          {t('Export CSV Report')}
        </button>
      </div>
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
        <h3 className="font-semibold text-sm mb-4">{t('Daily Appointment Trend')}</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.charts.dailyTrend}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={formatDate} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip labelFormatter={formatDate} />
              <Line type="monotone" dataKey="count" stroke="#8E44AD" strokeWidth={2.5} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
        <h3 className="font-semibold text-sm mb-4">{t('Monthly Appointment Trend')}</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.charts.monthlyTrend || []}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#6B3FA0" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function AdminLogs() {
  const { t } = useLanguage();
  const [logs, setLogs] = useState([]);
  useEffect(() => { getAdminLogs().then(setLogs); }, []);
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500">
          <tr>
            <th className="p-3.5">{t('Time')}</th>
            <th className="p-3.5">{t('User')}</th>
            <th className="p-3.5">{t('Action')}</th>
            <th className="p-3.5">{t('Details')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {logs.map((l) => (
            <tr key={l.id}>
              <td className="p-3.5 text-xs text-slate-500">{formatDate(l.created_at)}</td>
              <td className="p-3.5">{l.full_name || 'System'}</td>
              <td className="p-3.5 font-mono text-xs font-semibold">{l.action}</td>
              <td className="p-3.5 text-xs text-slate-600">{l.details}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AdminSettings() {
  const [settings, setSettings] = useState({ hospital_name: '', emergency_phone: '', support_email: '' });
  const { addToast } = useToast();
  useEffect(() => { getAdminSettings().then(setSettings); }, []);
  const save = async (e) => {
    e.preventDefault();
    await updateAdminSettings(settings);
    addToast('Settings saved', 'success');
  };
  return (
    <form onSubmit={save} className="max-w-lg bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-4">
      <h2 className="font-bold text-lg">System Settings</h2>
      <div>
        <label className="block text-xs font-semibold mb-1">Hospital Name</label>
        <input value={settings.hospital_name || ''} onChange={(e) => setSettings({ ...settings, hospital_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold mb-1">Emergency Phone</label>
        <input value={settings.emergency_phone || ''} onChange={(e) => setSettings({ ...settings, emergency_phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold mb-1">Support Email</label>
        <input value={settings.support_email || ''} onChange={(e) => setSettings({ ...settings, support_email: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
      </div>
      <button type="submit" className="px-5 py-2.5 bg-[#6B3FA0] text-white rounded-xl text-sm font-semibold">Save Settings</button>
    </form>
  );
}

export default function AdminDashboard() {
  const { t } = useLanguage();
  return (
    <DashboardLayout menuItems={menuItems} title={t('Admin Control Center')}>
      <Routes>
        <Route path="/" element={<AdminOverview />} />
        <Route path="/doctors" element={<AdminDoctors />} />
        <Route path="/patients" element={<AdminPatients />} />
        <Route path="/appointments" element={<AdminAppointments />} />
        <Route path="/departments" element={<AdminDepartments />} />
        <Route path="/billing" element={<AdminBilling />} />
        <Route path="/reports" element={<AdminReports />} />
        <Route path="/logs" element={<AdminLogs />} />
        <Route path="/settings" element={<AdminSettings />} />
      </Routes>
    </DashboardLayout>
  );
}
