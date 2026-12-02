import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';
import {
  HeartPulse, CalendarCheck, ShieldCheck, Clock, PhoneCall,
  Stethoscope, ArrowRight, Star, MapPin, Mail, HelpCircle
} from 'lucide-react';

export default function LandingPage() {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    api.get('/departments').then((res) => setDepartments(res.data.departments || [])).catch(() => {});
    api.get('/doctors?availableOnly=true').then((res) => setDoctors((res.data.doctors || []).slice(0, 6))).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F7FF] text-slate-800">
      {/* Navbar */}
      <header className="bg-white/90 backdrop-blur border-b border-slate-200/70 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-xl text-[#6B3FA0]">
            <div className="w-9 h-9 rounded-xl bg-[#6B3FA0] flex items-center justify-center">
              <HeartPulse className="w-5 h-5 text-[#8E44AD]" />
            </div>
            <span>SMARTCARE</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#about" className="hover:text-[#6B3FA0]">About</a>
            <a href="#departments" className="hover:text-[#6B3FA0]">Departments</a>
            <a href="#doctors" className="hover:text-[#6B3FA0]">Doctors</a>
            <a href="#faq" className="hover:text-[#6B3FA0]">FAQ</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-semibold text-[#6B3FA0] hover:bg-slate-100 rounded-xl transition"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-semibold bg-[#6B3FA0] text-white rounded-xl hover:bg-[#4E2A84] shadow-sm transition"
            >
              Book Appointment
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 text-[#8E44AD] text-xs font-semibold border border-teal-200 mb-5">
            <ShieldCheck className="w-4 h-4" /> Academic Healthcare SaaS Demonstration
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#6B3FA0] leading-tight tracking-tight">
            Modern Healthcare, <span className="text-[#8E44AD]">Simplified</span> for Every Patient.
          </h1>
          <p className="mt-5 text-lg text-slate-600 leading-relaxed max-w-xl">
            Book verified specialists across 10 clinical departments, manage digital invoices, and track your consultations in real time with SmartCare.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#6B3FA0] text-white font-semibold rounded-xl shadow-md hover:bg-[#4E2A84] transition"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-[#6B3FA0] font-semibold rounded-xl border border-slate-200 hover:bg-slate-50 transition"
            >
              Portal Login
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 grid grid-cols-2 gap-5"
        >
          {[
            { icon: CalendarCheck, label: 'Instant Booking', desc: 'Real-time slot conflict prevention' },
            { icon: Stethoscope, label: '10+ Specialties', desc: 'Cardiology, Neurology & more' },
            { icon: Clock, label: 'Zero Wait Queues', desc: 'Scheduled 30-min consultations' },
            { icon: PhoneCall, label: '24/7 Emergency', desc: '+1-800-SMARTCARE' }
          ].map((item, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-[#F8F7FF] border border-sky-100">
              <item.icon className="w-7 h-7 text-[#8E44AD] mb-3" />
              <h3 className="font-bold text-[#6B3FA0] text-sm">{item.label}</h3>
              <p className="text-xs text-slate-600 mt-1">{item.desc}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* About */}
      <section id="about" className="bg-white py-16 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
          <h2 className="text-3xl font-bold text-[#6B3FA0]">About SmartCare Medical Center</h2>
          <p className="mt-4 text-slate-600 leading-relaxed">
            SmartCare connects patients, physicians, and hospital administrators in one unified platform—delivering transparent scheduling, automated billing, and real-time clinical coordination.
          </p>
        </div>
      </section>

      {/* Departments */}
      <section id="departments" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-[#6B3FA0]">Clinical Departments</h2>
            <p className="text-slate-600 mt-1">Specialized care across 10 medical disciplines</p>
          </div>
          <Link to="/register" className="text-sm font-semibold text-[#8E44AD] hover:underline">
            Book a Consultation →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {departments.map((dept) => (
            <div
              key={dept.id}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#6B3FA0] flex items-center justify-center mb-3">
                <Stethoscope className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-[#6B3FA0] text-sm">{dept.name}</h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{dept.description}</p>
              <p className="text-[11px] font-semibold text-[#8E44AD] mt-3">
                {dept.doctor_count} Available Doctors
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Doctors */}
      <section id="doctors" className="bg-white py-16 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-[#6B3FA0] mb-8">Featured Specialists</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doc) => (
              <div key={doc.id} className="p-6 rounded-2xl bg-[#F8F7FF] border border-slate-200/80 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-full bg-[#6B3FA0] text-white flex items-center justify-center font-bold text-lg">
                      {doc.full_name.split(' ').slice(1, 3).map((n) => n[0]).join('')}
                    </div>
                    <div>
                      <h3 className="font-bold text-[#6B3FA0]">{doc.full_name}</h3>
                      <p className="text-xs text-[#8E44AD] font-semibold">{doc.department_name} • {doc.specialization}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mt-3">{doc.qualifications} • {doc.experience_years} yrs exp</p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-sm font-bold text-[#6B3FA0]">${doc.consultation_fee}</span>
                  {doc.avg_rating ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {doc.avg_rating} ({doc.review_count})
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">No reviews yet</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-[#6B3FA0] text-center mb-8">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {[
            { q: 'How do I book an appointment?', a: 'Register or sign in as a patient, open "Book Appointment", select your department, doctor, date, and available 30-minute slot.' },
            { q: 'Can I reschedule or cancel?', a: 'Yes, you can reschedule to another open slot or cancel anytime from your Appointments dashboard.' },
            { q: 'Are payments real?', a: 'No. This is an academic demonstration platform using a clearly labelled simulated payment flow.' }
          ].map((item, i) => (
            <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200">
              <h3 className="font-semibold text-[#6B3FA0] flex items-center gap-2 text-sm">
                <HelpCircle className="w-4 h-4 text-[#8E44AD]" /> {item.q}
              </h3>
              <p className="text-sm text-slate-600 mt-1.5">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#6B3FA0] text-sky-100 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2 font-bold text-white">
            <HeartPulse className="w-5 h-5 text-[#8E44AD]" /> SMARTCARE Hospital Management
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> 100 Health Plaza, Springfield</span>
            <span className="flex items-center gap-1"><PhoneCall className="w-3.5 h-3.5" /> +1-800-SMARTCARE</span>
            <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> support@smartcare.demo</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
