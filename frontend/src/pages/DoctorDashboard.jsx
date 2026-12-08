import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  getAppointments,
  updateAppointmentStatus,
  getPatients,
  getDoctorAvailability,
  updateDoctorAvailability,
  savePrescription,
} from '../services/doctorService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate } from '../utils/format';
import { LayoutDashboard, Calendar, Users, Clock, CheckCircle, XCircle } from 'lucide-react';

const menuItems = [
  { label: 'Overview', path: '/doctor', icon: LayoutDashboard },
  { label: 'Appointments', path: '/doctor/appointments', icon: Calendar },
  { label: 'My Patients', path: '/doctor/patients', icon: Users },
  { label: 'Availability', path: '/doctor/availability', icon: Clock }
];

function DoctorOverview() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const { addToast } = useToast();

  const load = () => getAppointments().then(setAppointments);
  useEffect(() => { load(); }, []);

  const [todayStr] = useState(() => new Date().toISOString().split('T')[0]);
  const todays = appointments.filter((a) => a.appointment_date === todayStr);
  const pending = appointments.filter((a) => a.status === 'Pending');
  const completed = appointments.filter((a) => a.status === 'Completed');

  const updateStatus = async (id, status) => {
    await updateAppointmentStatus(id, status);
    addToast(`Appointment marked ${status}`, 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800">
        <h2 className="text-xl font-bold text-[#6B3FA0] dark:text-sky-300">Welcome, {user?.full_name}</h2>
        <p className="text-xs text-slate-500 mt-1">{user?.doctor?.specialization} • Consultation Fee: ₹{user?.doctor?.consultation_fee}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Schedule", val: todays.length },
          { label: 'Total Appointments', val: appointments.length },
          { label: 'Pending Requests', val: pending.length },
          { label: 'Completed', val: completed.length }
        ].map((c) => (
          <div key={c.label} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
            <p className="text-xs text-slate-500">{c.label}</p>
            <p className="text-2xl font-bold text-[#6B3FA0] dark:text-sky-300 mt-1">{c.val}</p>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
        <h3 className="font-semibold text-sm mb-4">Pending & Today&apos;s Appointments</h3>
        <div className="space-y-3">
          {appointments.filter((a) => a.status === 'Pending' || a.appointment_date === todayStr).slice(0, 8).map((a) => (
            <div key={a.id} className="p-4 rounded-xl bg-[#F8F7FF] dark:bg-slate-800/60 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-sm">{a.patient_name} <span className="text-xs font-mono text-slate-400">({a.appointment_code})</span></p>
                <p className="text-xs text-slate-500">{formatDate(a.appointment_date)} at {a.appointment_time} • {a.consultation_type} • {a.reason}</p>
              </div>
              <div className="flex items-center gap-2">
                {a.status === 'Pending' && (
                  <>
                    <button onClick={() => setConfirmTarget(a)} className="px-3 py-1.5 bg-[#8E44AD] text-white rounded-lg text-xs font-semibold flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> Accept
                    </button>
                    <button onClick={() => updateStatus(a.id, 'Cancelled')} className="px-3 py-1.5 bg-rose-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </>
                )}
                {a.status === 'Confirmed' && (
                  <button onClick={() => updateStatus(a.id, 'Completed')} className="px-3 py-1.5 bg-[#6B3FA0] text-white rounded-lg text-xs font-semibold">
                    Mark Completed
                  </button>
                )}
              </div>
            </div>
          ))}
          {appointments.length === 0 && <p className="text-sm text-slate-500">No appointments assigned yet.</p>}
        </div>
      </div>
      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Confirm Appointment"
        message={confirmTarget ? `Accept and confirm appointment with ${confirmTarget.patient_name} on ${formatDate(confirmTarget.appointment_date)} at ${confirmTarget.appointment_time}?` : ''}
        confirmText="Accept & Confirm"
        onConfirm={async () => {
          const target = confirmTarget;
          setConfirmTarget(null);
          if (target) await updateStatus(target.id, 'Confirmed');
        }}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}

function DoctorAppointments() {
  const { t } = useLanguage();
  const [appointments, setAppointments] = useState([]);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [rxTarget, setRxTarget] = useState(null);
  const [rxForm, setRxForm] = useState({ diagnosis: '', medications: '', instructions: '' });
  const { addToast } = useToast();
  const load = () => getAppointments().then(setAppointments);
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await updateAppointmentStatus(id, status);
    addToast(`Appointment ${status}`, 'success');
    load();
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500">
          <tr>
            <th className="p-3.5">{t('Code')}</th>
            <th className="p-3.5">{t('Patient')}</th>
            <th className="p-3.5">{t('Date & Time')}</th>
            <th className="p-3.5">Reason</th>
            <th className="p-3.5">{t('Status')}</th>
            <th className="p-3.5">{t('Actions')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {appointments.map((a) => (
            <tr key={a.id}>
              <td className="p-3.5 font-mono text-xs">
                {a.appointment_code}
                {Boolean(a.is_emergency) && (
                  <span className="ml-1.5 px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">EMERGENCY</span>
                )}
              </td>
              <td className="p-3.5 font-medium">{a.patient_name}</td>
              <td className="p-3.5">{formatDate(a.appointment_date)} • {a.appointment_time}</td>
              <td className="p-3.5 text-xs text-slate-500">{a.reason}</td>
              <td className="p-3.5"><span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-700">{t(a.status)}</span></td>
              <td className="p-3.5 space-x-2">
                {a.status === 'Pending' && <button onClick={() => setConfirmTarget(a)} className="text-xs text-[#8E44AD] font-semibold">{t('Confirm')}</button>}
                {a.status === 'Confirmed' && <button onClick={() => updateStatus(a.id, 'Completed')} className="text-xs text-[#6B3FA0] font-semibold">{t('Complete')}</button>}
                {(a.status === 'Confirmed' || a.status === 'Completed') && (
                  <button
                    onClick={() => {
                      setRxTarget(a);
                      setRxForm({ diagnosis: '', medications: '', instructions: '' });
                    }}
                    className="text-xs text-emerald-600 font-semibold hover:underline"
                  >
                    Rx
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Confirm Appointment"
        message={confirmTarget ? `Confirm appointment with ${confirmTarget.patient_name} on ${formatDate(confirmTarget.appointment_date)} at ${confirmTarget.appointment_time}?` : ''}
        confirmText="Confirm"
        onConfirm={async () => {
          const target = confirmTarget;
          setConfirmTarget(null);
          if (target) await updateStatus(target.id, 'Confirmed');
        }}
        onCancel={() => setConfirmTarget(null)}
      />
      {rxTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-lg">Digital Prescription — {rxTarget.patient_name}</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await savePrescription({ appointment_id: rxTarget.id, ...rxForm });
                addToast('Prescription saved', 'success');
                setRxTarget(null);
              }}
              className="space-y-3"
            >
              <input
                required
                placeholder="Diagnosis"
                value={rxForm.diagnosis}
                onChange={(e) => setRxForm({ ...rxForm, diagnosis: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="Medications (e.g., Paracetamol 500mg - 1 tab twice daily)"
                value={rxForm.medications}
                onChange={(e) => setRxForm({ ...rxForm, medications: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border text-sm"
              />
              <input
                placeholder="Instructions (optional)"
                value={rxForm.instructions}
                onChange={(e) => setRxForm({ ...rxForm, instructions: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setRxTarget(null)} className="px-4 py-2 rounded-xl border text-sm">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#6B3FA0] text-white text-sm font-semibold">Save Prescription</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function DoctorPatients() {
  const [patients, setPatients] = useState([]);
  useEffect(() => { getPatients().then(setPatients); }, []);
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500">
          <tr>
            <th className="p-3.5">Patient</th>
            <th className="p-3.5">Phone</th>
            <th className="p-3.5">Gender</th>
            <th className="p-3.5">Visits</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {patients.map((p) => (
            <tr key={p.id}>
              <td className="p-3.5 font-medium">{p.full_name}</td>
              <td className="p-3.5">{p.phone || '-'}</td>
              <td className="p-3.5">{p.gender || '-'}</td>
              <td className="p-3.5 font-semibold">{p.total_appointments}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DoctorAvailability() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const [selectedDays, setSelectedDays] = useState(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [slotDuration, setSlotDuration] = useState(30);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user?.doctor?.id) return;
    getDoctorAvailability(user.doctor.id)
      .then((slots) => {
        if (slots.length > 0) {
          const uniqueDays = [...new Set(slots.map((s) => s.day_of_week))];
          setSelectedDays(uniqueDays);
          setStartTime(slots[0].start_time || '09:00');
          setEndTime(slots[slots.length - 1].end_time || '17:00');
          setSlotDuration(slots[0].slot_duration_minutes || 30);
        }
      })
      .catch(() => {});
  }, [user?.doctor?.id]);

  const toggleDay = (d) => {
    setSelectedDays((prev) => prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]);
  };

  const save = async () => {
    if (selectedDays.length === 0) {
      addToast('Please select at least one available day.', 'error');
      return;
    }
    if (startTime >= endTime) {
      addToast('End time must be after start time.', 'error');
      return;
    }
    setSaving(true);
    try {
      const availability = selectedDays.map((day) => ({
        day_of_week: day,
        start_time: startTime,
        end_time: endTime,
        slot_duration_minutes: Number(slotDuration)
      }));
      await updateDoctorAvailability(user.doctor.id, availability);
      addToast('Availability schedule updated!', 'success');
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to update availability', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-5">
      <h2 className="font-bold text-lg">Manage Consultation Availability</h2>
      <div className="flex flex-wrap gap-2">
        {days.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => toggleDay(d)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              selectedDays.includes(d) ? 'bg-[#6B3FA0] text-white border-[#6B3FA0]' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {d}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Start Time</label>
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">End Time</label>
          <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Slot Duration</label>
          <select
            value={slotDuration}
            onChange={(e) => setSlotDuration(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-sm"
          >
            <option value={15}>15 mins</option>
            <option value={20}>20 mins</option>
            <option value={30}>30 mins</option>
            <option value={45}>45 mins</option>
            <option value={60}>60 mins</option>
          </select>
        </div>
      </div>
      <button
        onClick={save}
        disabled={saving}
        className="px-5 py-2.5 bg-[#8E44AD] hover:bg-[#6B3FA0] text-white rounded-xl text-sm font-semibold transition disabled:opacity-60"
      >
        {saving ? 'Saving...' : 'Save Availability'}
      </button>
    </div>
  );
}

export default function DoctorDashboard() {
  return (
    <DashboardLayout menuItems={menuItems} title={t('Doctor Portal')}>
      <Routes>
        <Route path="/" element={<DoctorOverview />} />
        <Route path="/appointments" element={<DoctorAppointments />} />
        <Route path="/patients" element={<DoctorPatients />} />
        <Route path="/availability" element={<DoctorAvailability />} />
      </Routes>
    </DashboardLayout>
  );
}
