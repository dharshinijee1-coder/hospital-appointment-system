import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { HeartPulse, ArrowRight, X, Eye, EyeOff, User, Stethoscope, ShieldCheck } from 'lucide-react';

function AnimatedDoctor() {
  return (
    <motion.div
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      className="flex flex-col items-center select-none shrink-0 -mb-8 md:mb-0 md:-mr-6 z-10 scale-75 md:scale-100"
      aria-hidden="true"
    >
      <svg width="170" height="250" viewBox="0 0 170 250" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Shadow */}
        <ellipse cx="80" cy="240" rx="44" ry="8" fill="#6B3FA0" fillOpacity="0.15" />

        {/* Legs */}
        <rect x="56" y="182" width="16" height="48" rx="8" fill="#3B235A" />
        <rect x="86" y="182" width="16" height="48" rx="8" fill="#3B235A" />
        {/* Shoes */}
        <ellipse cx="64" cy="232" rx="12" ry="6" fill="#1E1B4B" />
        <ellipse cx="94" cy="232" rx="12" ry="6" fill="#1E1B4B" />

        {/* Body / Lab Coat */}
        <path d="M40 105C40 92 52 84 80 84C108 84 120 92 120 105L124 190H36L40 105Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2.5" />
        {/* Scrubs V-neck */}
        <path d="M65 86L80 116L95 86H65Z" fill="#8E44AD" />
        {/* Coat lapel */}
        <path d="M65 86L56 120L76 116" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        <path d="M95 86L104 120L84 116" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />

        {/* Stethoscope */}
        <path d="M58 90C52 108 55 128 70 132C85 136 102 124 102 92" stroke="#6B3FA0" strokeWidth="4" strokeLinecap="round" />
        <circle cx="70" cy="133" r="6" fill="#CBD5E1" stroke="#6B3FA0" strokeWidth="2.5" />

        {/* Neck & Head */}
        <rect x="70" y="70" width="20" height="18" rx="6" fill="#FDBA74" />
        <circle cx="80" cy="48" r="28" fill="#FED7AA" />
        {/* Hair */}
        <path d="M52 44C52 26 65 16 80 16C96 16 108 26 108 42C101 34 92 31 80 31C68 31 58 36 52 44Z" fill="#3B235A" />
        {/* Eyes & Smile */}
        <circle cx="70" cy="47" r="3" fill="#1E293B" />
        <circle cx="90" cy="47" r="3" fill="#1E293B" />
        <path d="M72 58C75 62 85 62 88 58" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
        {/* Doctor Headband / Badge */}
        <rect x="66" y="21" width="28" height="8" rx="4" fill="#6B3FA0" />
        <path d="M80 22.5V27.5M77.5 25H82.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />

        {/* Arms reaching right to carry the registration box (desktop) */}
        <g className="hidden md:block">
          <motion.g
            animate={{ rotate: [-2, 2, -2] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '110px', originY: '105px' }}
          >
            <path d="M112 102C132 104 148 110 162 108" stroke="#FFFFFF" strokeWidth="16" strokeLinecap="round" />
            <path d="M112 102C132 104 148 110 162 108" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
            <circle cx="163" cy="108" r="8" fill="#FED7AA" />
          </motion.g>
          <motion.g
            animate={{ rotate: [2, -2, 2] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '108px', originY: '132px' }}
          >
            <path d="M108 134C130 138 146 142 162 140" stroke="#FFFFFF" strokeWidth="16" strokeLinecap="round" />
            <path d="M108 134C130 138 146 142 162 140" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
            <circle cx="163" cy="140" r="8" fill="#FED7AA" />
          </motion.g>
        </g>

        {/* Arms resting at sides (mobile) */}
        <g className="md:hidden">
          <path d="M40 104C28 122 26 142 30 158" stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" />
          <path d="M40 104C28 122 26 142 30 158" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
          <circle cx="30" cy="160" r="7" fill="#FED7AA" />
          <path d="M120 104C132 122 134 142 130 158" stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" />
          <path d="M120 104C132 122 134 142 130 158" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
          <circle cx="130" cy="160" r="7" fill="#FED7AA" />
        </g>
      </svg>
    </motion.div>
  );
}

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const hasExplicitRole = ['patient', 'doctor', 'admin'].includes(roleParam);
  const initialRole = hasExplicitRole ? roleParam : 'patient';

  const [form, setForm] = useState({
    role: initialRole,
    full_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    gender: 'Male',
    address: '',
    specialization: '',
    qualifications: '',
    experience_years: '',
    consultation_fee: '',
    security_question: 'What is your favorite color?',
    security_answer: '',
    password: '',
    confirm_password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [genderOpen, setGenderOpen] = useState(false);
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      return addToast('Passwords do not match', 'error');
    }
    setSubmitting(true);
    try {
      const user = await register(form);
      addToast('Account created successfully!', 'success');
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'doctor') navigate('/doctor');
      else navigate('/patient');
    } catch (err) {
      addToast(err.response?.data?.error || 'Registration failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7FF] flex items-center justify-center p-4 py-10 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="flex flex-col md:flex-row items-center justify-center w-full max-w-2xl"
      >
        <AnimatedDoctor />
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="max-w-lg w-full bg-white rounded-2xl sm:rounded-3xl shadow-[0_20px_50px_-12px_rgba(107,63,160,0.28)] border border-purple-100 p-5 sm:p-8 relative z-20"
        >
          <Link
            to="/"
            aria-label="Exit to home"
            className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-[#6B3FA0] hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </Link>

        <div className="flex items-center gap-2.5 justify-center mb-4 sm:mb-5">
          <div className="w-9 h-9 rounded-xl bg-[#6B3FA0] flex items-center justify-center">
            <HeartPulse className="w-5 h-5 text-[#8E44AD]" />
          </div>
          <span className="text-lg sm:text-xl font-bold text-[#6B3FA0]">SMARTCARE</span>
        </div>

        <h1 className="text-lg sm:text-xl font-bold text-center text-slate-800 mb-4">
          {form.role === 'admin' ? 'Admin Registration' : form.role === 'doctor' ? 'Doctor Registration' : 'Patient Registration'}
        </h1>

        {!hasExplicitRole && (
          <div className="grid grid-cols-3 gap-2 mb-5">
            {[
              { role: 'patient', label: 'Patient', icon: User },
              { role: 'doctor', label: 'Doctor', icon: Stethoscope },
              { role: 'admin', label: 'Admin', icon: ShieldCheck },
            ].map((item) => {
              const Icon = item.icon;
              const active = form.role === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => setForm({ ...form, role: item.role })}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                    active
                      ? 'border-[#6B3FA0] bg-[#F8F7FF] text-[#6B3FA0] shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:border-[#C084FC] hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
            <input
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          {form.role === 'patient' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={form.date_of_birth}
                  onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="relative">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Gender</label>
                <button
                  type="button"
                  onClick={() => setGenderOpen((prev) => !prev)}
                  onBlur={() => setTimeout(() => setGenderOpen(false), 150)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-left text-slate-700 flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <span>{form.gender}</span>
                  <svg className={`w-4 h-4 text-slate-400 transition-transform ${genderOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {genderOpen && (
                  <div className="absolute z-20 mt-1 w-full rounded-xl border border-slate-200 bg-white shadow-lg py-1">
                    {['Male', 'Female', 'Other'].map((option) => (
                      <button
                        key={option}
                        type="button"
                        onMouseDown={() => {
                          setForm({ ...form, gender: option });
                          setGenderOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-sm transition-colors ${
                          form.gender === option
                            ? 'bg-sky-50 text-sky-700 font-medium'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </>
          )}

          {form.role === 'doctor' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Specialization</label>
                <input
                  placeholder="e.g. Cardiologist"
                  value={form.specialization}
                  onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Qualifications</label>
                <input
                  placeholder="e.g. MBBS, MD"
                  value={form.qualifications}
                  onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Experience (Years)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 5"
                  value={form.experience_years}
                  onChange={(e) => setForm({ ...form, experience_years: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Consultation Fee ($)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 100"
                  value={form.consultation_fee}
                  onChange={(e) => setForm({ ...form, consultation_fee: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Security Question</label>
            <select
              value={form.security_question}
              onChange={(e) => setForm({ ...form, security_question: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
            >
              <option value="What is your favorite color?">What is your favorite color?</option>
              <option value="What is your pet's name?">What is your pet&apos;s name?</option>
              <option value="What city were you born in?">What city were you born in?</option>
              <option value="What is your mother's maiden name?">What is your mother&apos;s maiden name?</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Security Answer</label>
            <input
              placeholder="For password recovery"
              value={form.security_answer}
              onChange={(e) => setForm({ ...form, security_answer: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Password *</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Confirm Password *</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={form.confirm_password}
                onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
                className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="sm:col-span-2 py-3 bg-[#6B3FA0] hover:bg-[#4E2A84] text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition"
          >
            {submitting ? 'Creating Account...' : <>Create {form.role === 'admin' ? 'Admin' : form.role === 'doctor' ? 'Doctor' : 'Patient'} Account <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>

        <p className="text-xs text-center text-slate-500 mt-5">
          Already registered?{' '}
          <Link to="/login" className="text-[#8E44AD] font-semibold hover:underline">
            Sign in
          </Link>
        </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
