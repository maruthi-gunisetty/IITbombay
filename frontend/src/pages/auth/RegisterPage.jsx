import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User, Phone, Eye, EyeOff, Home, AlertCircle, CheckCircle2, ArrowRight, Zap, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const demoRoles = [
  {
    role: 'Customer',
    label: 'Borrower / Owner',
    name: 'Rahul Sharma',
    email: 'rahul.sharma@demo.com',
    phone: '+91 98200 12345',
    pass: 'Demo@12345'
  },
  {
    role: 'Bank Officer',
    label: 'Credit Officer',
    name: 'Vikramaditya Sengupta',
    email: 'officer@demo.com',
    phone: '+91 98211 54321',
    pass: 'Demo@12345'
  },
  {
    role: 'Property Analyst',
    label: 'Asset Valuer',
    name: 'Ananya Deshmukh',
    email: 'analyst@demo.com',
    phone: '+91 98322 98765',
    pass: 'Demo@12345'
  }
];

const RegisterPage = () => {
  // Pre-filled with valid fake credentials so user can register immediately with 1 click
  const [formData, setFormData] = useState({
    fullName: 'Rahul Sharma',
    email: 'rahul.sharma@demo.com',
    phoneNumber: '+91 98200 12345',
    password: 'Demo@12345',
    confirmPassword: 'Demo@12345',
    accountType: 'Customer'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleFillDemo = (demo) => {
    setFormData({
      fullName: demo.name,
      email: demo.email,
      phoneNumber: demo.phone,
      password: demo.pass,
      confirmPassword: demo.pass,
      accountType: demo.role
    });
    setAgreeTerms(true);
    setError('');
  };

  const getPasswordStrength = () => {
    const p = formData.password;
    if (!p) return 0;
    let score = 0;
    if (p.length >= 8) score += 1;
    if (/[A-Z]/.test(p)) score += 1;
    if (/[0-9]/.test(p)) score += 1;
    if (/[^A-Za-z0-9]/.test(p)) score += 1;
    return score;
  };

  const strength = getPasswordStrength();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Password and confirmation password do not match.');
      return;
    }
    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }
    if (!agreeTerms) {
      setError('You must accept the terms of data processing and platform usage.');
      return;
    }

    setLoading(true);
    try {
      await register({
        full_name: formData.fullName,
        email: formData.email,
        phone_number: formData.phoneNumber,
        password: formData.password,
        account_type: formData.accountType
      });
      navigate('/dashboard');
    } catch (err) {
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative selection:bg-[#111111] selection:text-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <Link to="/" className="inline-flex items-center justify-center space-x-3 mb-5 group w-full">
          <div className="w-10 h-10 rounded-xl bg-[#111111] flex items-center justify-center shadow-sm">
            <Home className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-[#111111] uppercase">
            GRUHA ANWESH
          </span>
        </Link>
        <h2 className="text-center text-xl font-semibold text-[#111111] tracking-tight">
          Create Client &amp; Advisory Account
        </h2>
        <p className="mt-1.5 text-center text-xs text-[#737373]">
          Register to access property transparency, 3D models, and valuation workflows.
        </p>
      </div>

      <div className="mt-7 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <div className="bg-white border border-[#EAEAEA] py-8 px-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] rounded-2xl sm:px-10">

          {/* Quick Fake Credentials Banner */}
          <div className="mb-6 p-3.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-[#111111] text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center space-x-2 font-semibold text-[#111111]">
                <Sparkles className="w-4 h-4 text-[#111111]" />
                <span>Demo &amp; Fake Credentials Ready</span>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 bg-white border border-[#E5E5E5] rounded-full text-[#111111] uppercase">
                1-Click Ready
              </span>
            </div>
            <p className="text-[11px] text-[#525252] leading-relaxed">
              Default fake credentials are pre-filled below. Click any role button to switch or click <b>Complete Registration</b> to start.
            </p>
            <div className="grid grid-cols-3 gap-1.5 mt-2.5">
              {demoRoles.map((demo) => (
                <button
                  key={demo.role}
                  type="button"
                  onClick={() => handleFillDemo(demo)}
                  className={`py-1.5 px-2 rounded-full text-[10px] font-semibold border transition-all cursor-pointer ${
                    formData.accountType === demo.role
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#525252] border-[#E5E5E5] hover:border-[#111111] hover:text-[#111111]'
                  }`}
                >
                  {demo.role}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-start space-x-2.5 text-xs text-[#DC2626]">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Account Type Selector */}
            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                Designated Account Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { role: 'Customer', label: 'Borrower / Owner' },
                  { role: 'Bank Officer', label: 'Credit Officer' },
                  { role: 'Property Analyst', label: 'Asset Valuer' }
                ].map(({ role, label }) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      const match = demoRoles.find(d => d.role === role);
                      if (match) handleFillDemo(match);
                      else setFormData({ ...formData, accountType: role });
                    }}
                    className={`py-2 px-1 text-center rounded-xl border text-[11px] font-semibold transition-all cursor-pointer ${
                      formData.accountType === role
                        ? 'bg-[#111111] border-[#111111] text-white'
                        : 'bg-[#F7F7F7] border-[#E5E5E5] text-[#525252] hover:text-[#111111]'
                    }`}
                  >
                    <span className="block truncate">{role}</span>
                    <span className="block text-[9px] opacity-75 font-normal truncate">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Rahul Sharma"
                  className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#111111] placeholder-[#737373]/70 focus:outline-none focus:border-[#111111] focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@organization.com"
                  className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#111111] placeholder-[#737373]/70 focus:outline-none focus:border-[#111111] focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  placeholder="+91 98200 00000"
                  className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#111111] placeholder-[#737373]/70 focus:outline-none focus:border-[#111111] focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Min 8 characters"
                  className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl pl-10 pr-10 py-2.5 text-xs text-[#111111] placeholder-[#737373]/70 focus:outline-none focus:border-[#111111] focus:bg-white transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#111111] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password Strength Meter */}
              {formData.password && (
                <div className="mt-2 flex items-center space-x-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1 flex-1 rounded-full ${strength >= step
                          ? strength >= 3
                            ? 'bg-[#10B981]'
                            : 'bg-[#D97706]'
                          : 'bg-[#E5E5E5]'
                        }`}
                    />
                  ))}
                  <span className="text-[10px] text-[#737373] pl-1">
                    {strength <= 2 ? 'Moderate' : 'Strong'}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Repeat your password"
                  className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#111111] placeholder-[#737373]/70 focus:outline-none focus:border-[#111111] focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-start space-x-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded bg-white border-[#D4D4D8] text-[#111111] accent-[#111111] focus:ring-0 cursor-pointer"
                />
                <span className="text-[11px] text-[#525252] leading-tight select-none">
                  I accept the institutional terms of service, AI decision support disclosures, and privacy policies.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#111111] hover:bg-[#262626] text-white font-medium text-xs tracking-wide transition-all duration-200 disabled:opacity-50 flex items-center justify-center space-x-2 mt-4 cursor-pointer"
            >
              <span>{loading ? 'Creating Account...' : 'Complete Registration'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-[#737373]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#111111] hover:underline font-semibold">
              Sign In
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
