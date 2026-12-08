import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  getAppointments,
  getDepartments,
  getDoctorsByDepartment,
  getDoctorSlots,
  createAppointment,
  cancelAppointment,
  searchDoctors,
  getInvoices,
  payInvoice,
  updateProfile,
  getLiveQueue,
  getPrescriptions,
} from '../services/patientService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate } from '../utils/format';
import { QRCodeSVG } from 'qrcode.react';
import {
  LayoutDashboard, CalendarPlus, Calendar, Search, Receipt, User, CheckCircle2, Printer, Activity, FileText, AlertTriangle
} from 'lucide-react';

const menuItems = [
  { label: 'Overview', path: '/patient', icon: LayoutDashboard },
  { label: 'Book Appointment', path: '/patient/book', icon: CalendarPlus },
  { label: 'My Appointments', path: '/patient/appointments', icon: Calendar },
  { label: 'Live Token', path: '/patient/tokens', icon: Activity },
  { label: 'Prescriptions', path: '/patient/prescriptions', icon: FileText },
  { label: 'Find Doctors', path: '/patient/doctors', icon: Search },
  { label: 'Billing', path: '/patient/billing', icon: Receipt },
  { label: 'Profile', path: '/patient/profile', icon: User }
];

function PatientOverview() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  useEffect(() => { getAppointments().then(setAppointments); }, []);

  const upcoming = appointments.filter((a) => a.status === 'Pending' || a.status === 'Confirmed');
  const past = appointments.filter((a) => a.status === 'Completed' || a.status === 'Cancelled');

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#6B3FA0] dark:text-sky-300">Welcome back, {user?.full_name}</h2>
          <p className="text-xs text-slate-500 mt-1">Manage your consultations, prescriptions, and invoices in one place.</p>
        </div>
        <Link to="/patient/book" className="px-5 py-2.5 bg-[#6B3FA0] text-white rounded-xl text-sm font-semibold hover:bg-[#4E2A84] transition">
          + Book Appointment
        </Link>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
          <p className="text-xs text-slate-500">Upcoming Appointments</p>
          <p className="text-2xl font-bold text-[#6B3FA0] dark:text-sky-300 mt-1">{upcoming.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
          <p className="text-xs text-slate-500">Past Consultations</p>
          <p className="text-2xl font-bold text-[#8E44AD] mt-1">{past.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
          <p className="text-xs text-slate-500">Total Bookings</p>
          <p className="text-2xl font-bold text-slate-700 dark:text-slate-200 mt-1">{appointments.length}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
        <h3 className="font-semibold text-sm mb-4">Upcoming Appointments</h3>
        {upcoming.length === 0 ? (
          <p className="text-sm text-slate-500">No upcoming appointments. Book one anytime!</p>
        ) : (
          <div className="space-y-3">
            {upcoming.slice(0, 5).map((a) => (
              <div key={a.id} className="p-4 rounded-xl bg-[#F8F7FF] dark:bg-slate-800/60 flex flex-wrap justify-between items-center gap-3">
                <div>
                  <p className="font-semibold text-sm">{a.doctor_name} <span className="text-xs text-[#8E44AD]">({a.department_name})</span></p>
                  <p className="text-xs text-slate-500">{formatDate(a.appointment_date)} at {a.appointment_time} • {a.consultation_type}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-700">{a.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BookAppointment() {
  const preselectedDoctor = useLocation().state?.doctor || null;
  const [step, setStep] = useState(preselectedDoctor ? 3 : 1);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedDept, setSelectedDept] = useState(
    preselectedDoctor ? { id: preselectedDoctor.department_id, name: preselectedDoctor.department_name } : null
  );
  const [selectedDoc, setSelectedDoc] = useState(preselectedDoctor);
  const [todayStr] = useState(() => new Date().toISOString().split('T')[0]);
  const [date, setDate] = useState(() => new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');
  const [consultationType, setConsultationType] = useState('In-Person');
  const [isEmergency, setIsEmergency] = useState(false);
  const [confirmedAppt, setConfirmedAppt] = useState(null);
  const [confirmBookingOpen, setConfirmBookingOpen] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    getDepartments().then(setDepartments);
  }, []);

  useEffect(() => {
    if (selectedDept) {
      getDoctorsByDepartment(selectedDept.id).then(setDoctors);
    }
  }, [selectedDept]);

  useEffect(() => {
    if (selectedDoc && date) {
      getDoctorSlots(selectedDoc.id, date).then(setSlots);
    }
  }, [selectedDoc, date]);

  const handleConfirm = async () => {
    try {
      const res = await createAppointment({
        doctor_id: selectedDoc.id,
        department_id: selectedDept.id,
        appointment_date: date,
        appointment_time: time,
        reason,
        consultation_type: consultationType,
        is_emergency: isEmergency
      });
      setConfirmedAppt(res.appointment);
      addToast('Appointment booked successfully!', 'success');
      setStep(7);
    } catch (err) {
      addToast(err.response?.data?.error || 'Booking failed', 'error');
      if (selectedDoc && date) {
        getDoctorSlots(selectedDoc.id, date).then(setSlots);
      }
    }
  };

  if (step === 7 && confirmedAppt) {
    return (
      <div className="max-w-lg mx-auto bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 text-center space-y-5">
        <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
        <h2 className="text-2xl font-bold text-[#6B3FA0]">Booking Confirmed!</h2>
        <p className="text-sm text-slate-500">Appointment ID: <span className="font-mono font-bold text-slate-800 dark:text-white">{confirmedAppt.appointment_code}</span></p>
        <div className="flex justify-center p-4 bg-white rounded-2xl border inline-block mx-auto">
          <QRCodeSVG value={`SMARTCARE:${confirmedAppt.appointment_code}:${confirmedAppt.appointment_date}:${confirmedAppt.appointment_time}`} size={140} />
        </div>
        <p className="text-xs text-slate-500">{selectedDoc.full_name} • {formatDate(confirmedAppt.appointment_date)} at {confirmedAppt.appointment_time}</p>
        <div className="flex justify-center gap-3 pt-2">
          <button onClick={() => window.print()} className="px-4 py-2 rounded-xl border text-sm font-semibold flex items-center gap-1.5">
            <Printer className="w-4 h-4" /> Print Receipt
          </button>
          <Link to="/patient/appointments" className="px-4 py-2 rounded-xl bg-[#6B3FA0] text-white text-sm font-semibold">
            View My Appointments
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 p-6 lg:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <h2 className="font-bold text-lg text-[#6B3FA0] dark:text-sky-300">Smart Appointment Booking</h2>
        <span className="text-xs font-semibold text-[#8E44AD]">Step {step} of 6</span>
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-sm">1. Select Department</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {departments.map((d) => (
              <button
                key={d.id}
                onClick={() => { setSelectedDept(d); setStep(2); }}
                className="p-4 rounded-2xl border text-left hover:border-[#6B3FA0] hover:bg-sky-50/50 transition"
              >
                <p className="font-bold text-sm text-[#6B3FA0]">{d.name}</p>
                <p className="text-xs text-slate-500 mt-1">{d.doctor_count} Doctors Available</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-sm">2. Select Doctor ({selectedDept?.name})</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {doctors.map((doc) => (
              <button
                key={doc.id}
                onClick={() => { setSelectedDoc(doc); setStep(3); }}
                className="p-4 rounded-2xl border text-left hover:border-[#6B3FA0] transition"
              >
                <p className="font-bold text-sm">{doc.full_name}</p>
                <p className="text-xs text-[#8E44AD]">{doc.specialization}</p>
                <p className="text-xs text-slate-500 mt-1">Fee: ₹{doc.consultation_fee} • {doc.experience_years} yrs exp</p>
              </button>
            ))}
          </div>
          <button onClick={() => setStep(1)} className="text-xs text-slate-500 hover:underline">← Back</button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-sm">3. Select Appointment Date</h3>
          <input
            type="date"
            min={todayStr}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-4 py-2.5 rounded-xl border text-sm"
          />
          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="px-4 py-2 rounded-xl border text-sm">Back</button>
            <button onClick={() => setStep(4)} className="px-5 py-2 rounded-xl bg-[#6B3FA0] text-white text-sm font-semibold">Next: Time Slots</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-sm">4. Select Available Time Slot ({date})</h3>
          {slots.length === 0 ? (
            <p className="text-sm text-rose-500">No available slots on this date. Please pick another date.</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {slots.map((s) => (
                <button
                  key={s}
                  onClick={() => { setTime(s); setStep(5); }}
                  className={`py-2.5 rounded-xl border text-xs font-semibold ${time === s ? 'bg-[#6B3FA0] text-white' : 'hover:border-[#6B3FA0]'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <button onClick={() => setStep(3)} className="text-xs text-slate-500 hover:underline">← Change Date</button>
        </div>
      )}

      {step === 5 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-sm">5. Enter Appointment Details</h3>
          <div>
            <label className="block text-xs font-semibold mb-1">Consultation Type</label>
            <select value={consultationType} onChange={(e) => setConsultationType(e.target.value)} className="w-full px-3 py-2 rounded-xl border text-sm">
              <option value="In-Person">In-Person Visit</option>
              <option value="Video">Video Consultation</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Reason for Visit *</label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe your symptoms or reason for consultation..."
              className="w-full px-3 py-2 rounded-xl border text-sm"
            />
          </div>
          <label className="flex items-center gap-2.5 p-3 rounded-xl border border-rose-200 bg-rose-50/70 dark:bg-rose-950/20 dark:border-rose-900 cursor-pointer">
            <input type="checkbox" checked={isEmergency} onChange={(e) => setIsEmergency(e.target.checked)} className="w-4 h-4 accent-rose-600" />
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
              Mark as Emergency Appointment (Priority Queue)
            </span>
          </label>
          <div className="flex gap-3">
            <button onClick={() => setStep(4)} className="px-4 py-2 rounded-xl border text-sm">Back</button>
            <button disabled={!reason.trim()} onClick={() => setStep(6)} className="px-5 py-2 rounded-xl bg-[#6B3FA0] text-white text-sm font-semibold disabled:opacity-50">
              Review Booking
            </button>
          </div>
        </div>
      )}

      {step === 6 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-sm">6. Review & Confirm Booking</h3>
          <div className="p-4 rounded-2xl bg-[#F8F7FF] dark:bg-slate-800 space-y-2 text-sm">
            <p><strong>Department:</strong> {selectedDept?.name}</p>
            <p><strong>Doctor:</strong> {selectedDoc?.full_name}</p>
            <p><strong>Date & Time:</strong> {formatDate(date)} at {time}</p>
            <p><strong>Type:</strong> {consultationType}</p>
            <p><strong>Reason:</strong> {reason}</p>
            <p><strong>Consultation Fee:</strong> ₹{selectedDoc?.consultation_fee}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep(5)} className="px-4 py-2 rounded-xl border text-sm">Back</button>
            <button onClick={() => setConfirmBookingOpen(true)} className="px-6 py-2.5 rounded-xl bg-[#8E44AD] text-white text-sm font-semibold">
              Confirm Appointment
            </button>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={confirmBookingOpen}
        title="Confirm Appointment"
        message={`Book appointment with ${selectedDoc?.full_name || 'selected doctor'} on ${formatDate(date)} at ${time}?`}
        confirmText="Confirm Appointment"
        onConfirm={() => {
          setConfirmBookingOpen(false);
          handleConfirm();
        }}
        onCancel={() => setConfirmBookingOpen(false)}
      />
    </div>
  );
}

function PatientAppointments() {
  const [appointments, setAppointments] = useState([]);
  const { addToast } = useToast();
  const load = () => getAppointments().then(setAppointments);
  useEffect(() => { load(); }, []);

  const cancelAppt = async (id) => {
    await cancelAppointment(id);
    addToast('Appointment cancelled', 'info');
    load();
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500">
          <tr>
            <th className="p-3.5">Code</th>
            <th className="p-3.5">Doctor</th>
            <th className="p-3.5">Date & Time</th>
            <th className="p-3.5">Status</th>
            <th className="p-3.5">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {appointments.map((a) => (
            <tr key={a.id}>
              <td className="p-3.5 font-mono text-xs">{a.appointment_code}</td>
              <td className="p-3.5 font-medium">{a.doctor_name}<div className="text-xs text-slate-400">{a.department_name}</div></td>
              <td className="p-3.5">{formatDate(a.appointment_date)} • {a.appointment_time}</td>
              <td className="p-3.5"><span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-700">{a.status}</span></td>
              <td className="p-3.5">
                {(a.status === 'Pending' || a.status === 'Confirmed') && (
                  <button onClick={() => cancelAppt(a.id)} className="text-xs text-rose-600 font-semibold hover:underline">Cancel</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FindDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  useEffect(() => {
    searchDoctors(search).then(setDoctors);
  }, [search]);

  return (
    <div className="space-y-4">
      <input
        placeholder="Search by doctor name, specialization, or department..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white dark:bg-slate-900"
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {doctors.map((d) => (
          <div key={d.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
            <h3 className="font-bold text-[#6B3FA0] dark:text-sky-300">{d.full_name}</h3>
            <p className="text-xs text-[#8E44AD] font-semibold">{d.department_name} • {d.specialization}</p>
            <p className="text-xs text-slate-500 mt-2">{d.qualifications} • {d.experience_years} yrs exp</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-bold text-sm">₹{d.consultation_fee}</span>
              <Link to="/patient/book" state={{ doctor: d }} className="text-xs font-semibold text-[#6B3FA0] hover:underline">Book Now →</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PatientBilling() {
  const [invoices, setInvoices] = useState([]);
  const [payingInvoice, setPayingInvoice] = useState(null);
  const { addToast } = useToast();
  const load = () => getInvoices().then(setInvoices);
  useEffect(() => { load(); }, []);

  const handleConfirmPayment = async () => {
    if (!payingInvoice) return;
    await payInvoice(payingInvoice.id);
    addToast('Payment completed successfully!', 'success');
    setPayingInvoice(null);
    load();
  };

  return (
    <div className="space-y-3">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500">
            <tr>
              <th className="p-3.5">Invoice #</th>
              <th className="p-3.5">Doctor</th>
              <th className="p-3.5">Amount</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {invoices.map((inv) => (
              <tr key={inv.id}>
                <td className="p-3.5 font-mono text-xs">{inv.invoice_number}</td>
                <td className="p-3.5">{inv.doctor_name}</td>
                <td className="p-3.5 font-semibold">₹{inv.amount}</td>
                <td className="p-3.5">{inv.payment_status}</td>
                <td className="p-3.5">
                  {inv.payment_status === 'Pending' && (
                    <button onClick={() => setPayingInvoice(inv)} className="px-3 py-1 bg-[#8E44AD] text-white rounded-lg text-xs font-semibold hover:bg-[#7D3C98]">
                      Pay Now
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {payingInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 max-w-sm w-full text-center space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-[#6B3FA0]">Scan QR to Pay</h3>
            <p className="text-xs text-slate-500">
              Invoice <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">{payingInvoice.invoice_number}</span> • {payingInvoice.doctor_name}
            </p>
            <div className="flex justify-center p-4 bg-white rounded-2xl border border-slate-200 inline-block mx-auto">
              <QRCodeSVG
                value={`upi://pay?pa=smartcare@upi&pn=SmartCare%20Hospital&am=${payingInvoice.amount}&cu=INR&tn=${encodeURIComponent(payingInvoice.invoice_number)}`}
                size={180}
              />
            </div>
            <p className="text-xl font-bold text-slate-800 dark:text-white">₹{payingInvoice.amount}</p>
            <p className="text-xs text-slate-500">Scan with any UPI app (GPay, PhonePe, Paytm)</p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayingInvoice(null)}
                className="flex-1 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPayment}
                className="flex-1 py-2 rounded-xl bg-[#6B3FA0] text-white text-xs font-semibold hover:bg-[#5B328A]"
              >
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PatientProfile() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    address: user?.patient?.address || '',
    blood_group: user?.patient?.blood_group || ''
  });

  const save = async (e) => {
    e.preventDefault();
    await updateProfile(form);
    await refreshUser();
    addToast('Profile updated', 'success');
  };

  return (
    <form onSubmit={save} className="max-w-lg bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-4">
      <h2 className="font-bold text-lg">Personal Profile</h2>
      <div>
        <label className="block text-xs font-semibold mb-1">Full Name</label>
        <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold mb-1">Phone</label>
        <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold mb-1">Address</label>
        <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold mb-1">Blood Group</label>
        <input value={form.blood_group} onChange={(e) => setForm({ ...form, blood_group: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
      </div>
      <button type="submit" className="px-5 py-2.5 bg-[#6B3FA0] text-white rounded-xl text-sm font-semibold">Save Profile</button>
    </form>
  );
}

function LiveTokenTracker() {
  const { t } = useLanguage();
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    getLiveQueue().then((data) => {
      setQueues(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 15000);
    return () => clearInterval(timer);
  }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading live token status...</p>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-lg">{t('Live Token & Queue Tracking')}</h2>
        <button onClick={load} className="px-3 py-1.5 rounded-xl border text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800">
          {t('Refresh')}
        </button>
      </div>
      {queues.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 text-sm text-slate-500">
          No active upcoming appointments in queue.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {queues.map((q) => (
            <div key={q.appointment_id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-slate-400">{q.appointment_code}</span>
                {q.is_emergency && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">Emergency</span>
                )}
              </div>
              <div>
                <h3 className="font-bold text-base">{q.doctor_name}</h3>
                <p className="text-xs text-slate-500">{q.department_name} • {formatDate(q.appointment_date)} at {q.appointment_time}</p>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
                <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/30">
                  <p className="text-[11px] text-slate-500">{t('Your Token')}</p>
                  <p className="text-lg font-bold text-[#6B3FA0]">#{q.my_token}</p>
                </div>
                <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                  <p className="text-[11px] text-slate-500">{t('Now Serving')}</p>
                  <p className="text-lg font-bold text-emerald-600">#{q.current_serving_token}</p>
                </div>
                <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/30">
                  <p className="text-[11px] text-slate-500">{t('Ahead')}</p>
                  <p className="text-lg font-bold text-amber-600">{q.patients_ahead}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PatientPrescriptions() {
  const { t } = useLanguage();
  const [prescriptions, setPrescriptions] = useState([]);
  useEffect(() => { getPrescriptions().then(setPrescriptions); }, []);

  return (
    <div className="space-y-4">
      <h2 className="font-bold text-lg">{t('Digital Prescriptions')}</h2>
      {prescriptions.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 text-sm text-slate-500">
          No prescriptions recorded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {prescriptions.map((pr) => (
            <div key={pr.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div>
                  <h3 className="font-bold text-sm">{pr.doctor_name} <span className="text-xs font-normal text-slate-500">({pr.specialization})</span></h3>
                  <p className="text-xs text-slate-400">{pr.appointment_code} • {formatDate(pr.appointment_date)}</p>
                </div>
                <button onClick={() => window.print()} className="px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1 hover:bg-slate-50">
                  <Printer className="w-3.5 h-3.5" /> {t('Print')}
                </button>
              </div>
              <div className="text-sm space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                <p><strong>{t('Diagnosis')}:</strong> {pr.diagnosis}</p>
                <p><strong>{t('Medications')}:</strong> {pr.medications}</p>
                {pr.instructions && <p><strong>{t('Instructions')}:</strong> {pr.instructions}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PatientDashboard() {
  return (
    <DashboardLayout menuItems={menuItems} title={t('Patient Portal')}>
      <Routes>
        <Route path="/" element={<PatientOverview />} />
        <Route path="/book" element={<BookAppointment />} />
        <Route path="/appointments" element={<PatientAppointments />} />
        <Route path="/tokens" element={<LiveTokenTracker />} />
        <Route path="/prescriptions" element={<PatientPrescriptions />} />
        <Route path="/doctors" element={<FindDoctors />} />
        <Route path="/billing" element={<PatientBilling />} />
        <Route path="/profile" element={<PatientProfile />} />
      </Routes>
    </DashboardLayout>
  );
}
