import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { HeartPulse, Lock, Mail, ArrowRight, X, ShieldCheck, Stethoscope, User, Eye, EyeOff, Phone, HelpCircle, ArrowLeft } from 'lucide-react';

const DEMO_ACCOUNTS = [
  {
    role: 'admin',
    label: 'Admin',
    email: 'admin@smartcare.demo',
    password: 'Admin@123',
    icon: ShieldCheck,
  },
  {
    role: 'doctor',
    label: 'Doctor',
    email: 'doctor@smartcare.demo',
    password: 'Doctor@123',
    icon: Stethoscope,
  },
  {
    role: 'patient',
    label: 'Patient',
    email: 'patient@smartcare.demo',
    password: 'Patient@123',
    icon: User,
  },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState('patient');
  const [submitting, setSubmitting] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMethod, setResetMethod] = useState('phone');
  const [resetPhone, setResetPhone] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState(null);
  const [resetAnswer, setResetAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetting, setResetting] = useState(false);
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleDemoFill = (account) => {
    setSelectedRole(account.role);
    setEmail(account.email);
    setPassword(account.password);
  };

  const fetchSecurityQuestion = async (targetEmail) => {
    if (!targetEmail) return;
    try {
      const res = await api.get(`/auth/security-question?email=${encodeURIComponent(targetEmail)}`);
      setSecurityQuestion(res.data.security_question);
    } catch {
      setSecurityQuestion(null);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setResetting(true);
    try {
      const res = await api.post('/auth/forgot-password', {
        email: resetEmail,
        method: resetMethod,
        phone: resetPhone,
        security_answer: resetAnswer,
        new_password: newPassword
      });
      addToast(res.data.message || 'Password reset successfully!', 'success');
      setForgotMode(false);
      setEmail(resetEmail);
      setPassword('');
      setNewPassword('');
      setResetPhone('');
      setResetAnswer('');
    } catch (err) {
      addToast(err.response?.data?.error || 'Password reset failed', 'error');
    } finally {
      setResetting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      addToast(`Welcome back, ${user.full_name}!`, 'success');
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'doctor') navigate('/doctor');
      else navigate('/patient');
    } catch (err) {
      addToast(err.response?.data?.error || 'Login failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7FF] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8 relative">
        <Link
          to="/"
          aria-label="Exit to home"
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-[#6B3FA0] hover:bg-slate-100 transition"
        >
          <X className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-2.5 justify-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#6B3FA0] flex items-center justify-center">
            <HeartPulse className="w-6 h-6 text-[#8E44AD]" />
          </div>
          <span className="text-2xl font-bold text-[#6B3FA0]">SMARTCARE</span>
        </div>

        {forgotMode ? (
          <>
            <h1 className="text-xl font-bold text-center text-slate-800">Reset your password</h1>
            <p className="text-xs text-center text-slate-500 mt-1 mb-5">Verify with your phone number or security question</p>

            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    onBlur={() => { if (resetMethod === 'security') fetchSecurityQuestion(resetEmail); }}
                    placeholder="you@smartcare.demo"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#C084FC]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setResetMethod('phone')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                    resetMethod === 'phone'
                      ? 'border-[#6B3FA0] bg-[#F8F7FF] text-[#6B3FA0]'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  Phone Number
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResetMethod('security');
                    fetchSecurityQuestion(resetEmail);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                    resetMethod === 'security'
                      ? 'border-[#6B3FA0] bg-[#F8F7FF] text-[#6B3FA0]'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Security Question
                </button>
              </div>

              {resetMethod === 'phone' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Registered Phone Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={resetPhone}
                      onChange={(e) => setResetPhone(e.target.value)}
                      placeholder="+1-555-0100"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#C084FC]"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    {securityQuestion || 'Security Question Answer'}
                  </label>
                  <input
                    type="text"
                    required
                    value={resetAnswer}
                    onChange={(e) => setResetAnswer(e.target.value)}
                    placeholder="Enter your security answer"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#C084FC]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#C084FC]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={resetting}
                className="w-full py-3 bg-[#6B3FA0] hover:bg-[#4E2A84] text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                {resetting ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>

            <button
              type="button"
              onClick={() => setForgotMode(false)}
              className="w-full mt-4 text-xs text-slate-500 hover:text-[#6B3FA0] font-semibold flex items-center justify-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </button>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold text-center text-slate-800">Sign in to your portal</h1>
        <p className="text-xs text-center text-slate-500 mt-1 mb-5">Admin, Doctor, and Patient access</p>

        <div className="mb-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 text-center mb-2">
            Quick Demo Access (Click to fill)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = acc.icon;
              const isSelected = selectedRole === acc.role && email === acc.email;
              return (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => handleDemoFill(acc)}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-semibold transition ${
                    isSelected
                      ? 'border-[#6B3FA0] bg-[#F8F7FF] text-[#6B3FA0] shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:border-[#C084FC] hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{acc.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@smartcare.demo"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#C084FC]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-600">Password</label>
              <button
                type="button"
                onClick={() => {
                  setResetEmail(email);
                  setForgotMode(true);
                  if (email) fetchSecurityQuestion(email);
                }}
                className="text-xs font-semibold text-[#8E44AD] hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#C084FC]"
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

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-[#6B3FA0] hover:bg-[#4E2A84] text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : <>Sign In <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>

        <p className="text-xs text-center text-slate-500 mt-6">
          New {selectedRole}?{' '}
          <Link to={`/register?role=${selectedRole}`} className="text-[#8E44AD] font-semibold hover:underline">
            Create an account
          </Link>
        </p>
          </>
        )}
      </div>
    </div>
  );
}
