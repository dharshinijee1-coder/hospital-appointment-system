import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getDepartments, getAvailableDoctors } from '../services/landingService';
import stethoscopeBg from '../assets/stethoscope-3d.jpg';
import {
  HeartPulse, CalendarCheck, ShieldCheck, Clock, PhoneCall,
  Stethoscope, ArrowRight, Star, MapPin, Mail, HelpCircle
} from 'lucide-react';

const PAGES = [
  { id: 'home', label: 'Home', path: '/' },
  { id: 'about', label: 'About', path: '/about' },
  { id: 'departments', label: 'Departments', path: '/departments' },
  { id: 'doctors', label: 'Doctors', path: '/doctors' },
  { id: 'faq', label: 'FAQ', path: '/faq' },
];

export default function LandingPage() {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();

  const currentPage = PAGES.find((p) => p.path === location.pathname) || PAGES[0];
  const activePage = currentPage.id;

  useEffect(() => {
    getDepartments().then(setDepartments).catch(() => {});
    getAvailableDoctors(6).then(setDoctors).catch(() => {});
  }, []);

  const goToPage = (path) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7FF] text-slate-800">
      {/* Navbar */}
      <header className="bg-white/90 backdrop-blur border-b border-slate-200/70 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={() => goToPage('/')}
            className="flex items-center gap-2 font-bold text-base sm:text-xl text-[#6B3FA0] cursor-pointer shrink-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#6B3FA0] flex items-center justify-center">
              <HeartPulse className="w-4 h-4 sm:w-5 sm:h-5 text-[#8E44AD]" />
            </div>
            <span>SMARTCARE</span>
          </button>

          <nav className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-600">
            {PAGES.map((page) => (
              <button
                key={page.id}
                type="button"
                onClick={() => goToPage(page.path)}
                className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                  activePage === page.id
                    ? 'bg-[#6B3FA0] text-white font-semibold'
                    : 'hover:text-[#6B3FA0] hover:bg-slate-100'
                }`}
              >
                {page.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <Link
              to="/login"
              className="px-2.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold text-[#6B3FA0] hover:bg-slate-100 rounded-xl transition whitespace-nowrap"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-2.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold bg-[#6B3FA0] text-white rounded-xl hover:bg-[#4E2A84] shadow-sm transition whitespace-nowrap"
            >
              Book Appointment
            </Link>
          </div>
        </div>

        {/* Mobile Navigation */}
        <nav className="flex md:hidden items-center gap-1.5 px-4 pb-3 overflow-x-auto text-xs font-medium text-slate-600">
          {PAGES.map((page) => (
            <button
              key={page.id}
              type="button"
              onClick={() => goToPage(page.path)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition cursor-pointer ${
                activePage === page.id
                  ? 'bg-[#6B3FA0] text-white font-semibold'
                  : 'bg-slate-100/80 hover:text-[#6B3FA0]'
              }`}
            >
              {page.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero / Home */}
        {activePage === 'home' && (
          <section
            className="relative overflow-hidden bg-cover bg-[position:80%_center] lg:bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${stethoscopeBg})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-[#F8F7FF]/85 via-[#F8F7FF]/55 to-[#F8F7FF]/75 lg:bg-gradient-to-r lg:from-[#F8F7FF]/90 lg:via-[#F8F7FF]/70 lg:to-transparent pointer-events-none" />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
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
          style={{ perspective: '1000px' }}
        >
          <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 border border-purple-200/80 grid grid-cols-2 gap-5 shadow-[0_25px_50px_-12px_rgba(107,63,160,0.35),0_10px_0_0_rgba(107,63,160,0.15)] transform-gpu [transform:rotateY(-5deg)_rotateX(3deg)] hover:[transform:rotateY(0deg)_rotateX(0deg)_translateY(-4px)] transition-all duration-300">
            {[
              { icon: CalendarCheck, label: 'Instant Booking', desc: 'Real-time slot conflict prevention' },
              { icon: Stethoscope, label: '10+ Specialties', desc: 'Cardiology, Neurology & more' },
              { icon: Clock, label: 'Zero Wait Queues', desc: 'Scheduled 30-min consultations' },
              { icon: PhoneCall, label: '24/7 Emergency', desc: '+1-800-SMARTCARE' }
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-gradient-to-br from-[#F8F7FF] to-white border border-purple-100 shadow-[0_8px_20px_-6px_rgba(107,63,160,0.22),0_4px_0_0_rgba(142,68,173,0.12)] hover:-translate-y-1 hover:shadow-[0_14px_24px_-6px_rgba(107,63,160,0.3)] transition-all duration-200"
              >
                <item.icon className="w-7 h-7 text-[#8E44AD] mb-3" />
                <h3 className="font-bold text-[#6B3FA0] text-sm">{item.label}</h3>
                <p className="text-xs text-slate-600 mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
            </div>
          </section>
        )}

        {/* About */}
        {activePage === 'about' && (
          <section id="about" className="bg-white py-16 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
          <h2 className="text-3xl font-bold text-[#6B3FA0]">About SmartCare Medical Center</h2>
          <p className="mt-4 text-slate-600 leading-relaxed">
            SmartCare connects patients, physicians, and hospital administrators in one unified platform—delivering transparent scheduling, automated billing, and real-time clinical coordination.
          </p>
        </div>
          </section>
        )}

        {/* Departments */}
        {activePage === 'departments' && (
          <section id="departments" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#6B3FA0]">Clinical Departments</h2>
            <p className="text-slate-600 mt-1 text-sm sm:text-base">Specialized care across 10 medical disciplines</p>
          </div>
          <Link
            to="/register"
            className="inline-flex items-center gap-1.5 shrink-0 w-fit px-4 py-2 rounded-xl bg-[#6B3FA0] text-white text-sm font-semibold hover:bg-[#4E2A84] shadow-sm transition"
          >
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
        )}

        {/* Featured Doctors */}
        {activePage === 'doctors' && (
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
        )}

        {/* FAQ */}
        {activePage === 'faq' && (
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
        )}
      </main>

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
