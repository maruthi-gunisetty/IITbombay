import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, Home, AlertCircle, ArrowRight, Zap, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const demoProfiles = [
  {
    role: "Bank Officer",
    email: "officer@propwise.ai",
    pass: "Officer@PropWise2026",
    badge: "Underwriting & Loans",
    color: "#3978F6",
    bg: "bg-blue-50 border-blue-200 text-blue-700"
  },
  {
    role: "Customer / Borrower",
    email: "customer@propwise.ai",
    pass: "Customer@PropWise2026",
    badge: "Portfolio & Applications",
    color: "#059669",
    bg: "bg-emerald-50 border-emerald-200 text-emerald-700"
  },
  {
    role: "Property Analyst",
    email: "analyst@propwise.ai",
    pass: "Analyst@PropWise2026",
    badge: "Valuation & Risk",
    color: "#0284C7",
    bg: "bg-sky-50 border-sky-200 text-sky-700"
  },
  {
    role: "Enterprise Admin",
    email: "admin@propwise.ai",
    pass: "Admin@PropWise2026",
    badge: "Full Governance",
    color: "#D97706",
    bg: "bg-amber-50 border-amber-200 text-amber-800"
  }
];

export default function LoginPage() {
  // Pre-fill fake/demo credentials by default so user can sign in immediately
  const [email, setEmail] = useState('officer@propwise.ai');
  const [password, setPassword] = useState('Officer@PropWise2026');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password, rememberMe);
      navigate('/dashboard');
    } catch (err) {
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleInstantLogin = async (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
    setLoading(true);
    try {
      await login(demoEmail, demoPass, true);
      navigate('/dashboard');
    } catch (err) {
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative selection:bg-[#111111] selection:text-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <Link to="/" className="inline-flex items-center justify-center space-x-3 mb-4 group">
          <div className="w-10 h-10 rounded-xl bg-[#111111] flex items-center justify-center shadow-sm">
            <Home className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-[#111111] uppercase">
            GRUHA ANWESH
          </span>
        </Link>
        <h2 className="text-xl font-semibold text-[#111111] tracking-tight">
          Client &amp; Advisory Portal
        </h2>
        <p className="mt-1 text-xs text-[#737373] max-w-sm mx-auto leading-relaxed">
          Every Dream Deserves an Address. Sign in to access property transparency, 3D views, and AI intelligence.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <div className="bg-white border border-[#EAEAEA] py-8 px-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] rounded-2xl sm:px-10">

          {/* Demo Mode Notification Banner */}
          <div className="mb-6 p-3.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] flex items-start space-x-3 text-xs text-[#111111]">
            <Zap className="w-4 h-4 text-[#111111] flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">Testing &amp; Demo Credentials Enabled</span>
              <span className="text-[11px] text-[#525252] leading-relaxed block mt-0.5">
                You can enter <b>any custom or fake credentials</b> (e.g. test@demo.com / 123456) or click any 1-click profile below.
              </span>
            </div>
          </div>

          {/* 1-Click Instant Demo Login Buttons */}
          <div className="mb-6">
            <span className="text-[10px] font-semibold text-[#737373] uppercase block tracking-wider mb-2">
              1-Click Instant Demo Access
            </span>
            <div className="grid grid-cols-2 gap-2">
              {demoProfiles.map((p) => (
                <button
                  key={p.role}
                  type="button"
                  onClick={() => handleInstantLogin(p.email, p.pass)}
                  disabled={loading}
                  className="p-2.5 rounded-xl border border-[#EAEAEA] hover:border-[#111111] bg-[#FAFAFA] hover:bg-white text-left transition-all duration-150 cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#111111] transition-colors">
                      {p.role}
                    </span>
                    <ArrowRight className="w-3 h-3 text-[#737373] group-hover:text-[#111111] group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <span className="text-[10px] text-[#737373] block mt-0.5 truncate">{p.email}</span>
                  <span className="inline-block text-[9px] font-medium px-2 py-0.5 rounded-full mt-1.5 border border-[#E5E5E5] bg-white text-[#525252]">
                    {p.badge}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#EAEAEA]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-[10px] font-medium text-[#737373]">
                Or Sign In With Custom Credentials
              </span>
            </div>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-start space-x-2.5 text-xs text-[#DC2626]">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                Email Address (Any email accepted)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. officer@propwise.ai or test@demo.com"
                  className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#111111] placeholder-[#737373]/70 focus:outline-none focus:border-[#111111] focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#111111]">
                  Password (Any password accepted)
                </label>
                <Link
                  to="/forgot-password"
                  className="text-[11px] text-[#525252] hover:text-[#111111] underline transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter any password"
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
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded bg-white border-[#D4D4D8] text-[#111111] accent-[#111111] focus:ring-0 cursor-pointer"
                />
                <span className="text-xs text-[#525252]">Remember session on this device</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#111111] hover:bg-[#262626] text-white font-medium text-xs tracking-wide transition-all duration-200 disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>{loading ? 'Authenticating Session...' : 'Sign In to Workspace'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-[#737373]">
            Want to register a brand new account?{' '}
            <Link to="/register" className="text-[#111111] hover:underline font-semibold">
              Create an account
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
