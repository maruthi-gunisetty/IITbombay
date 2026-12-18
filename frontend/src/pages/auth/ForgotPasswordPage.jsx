import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Home, AlertCircle, CheckCircle2, ArrowRight, Lock } from 'lucide-react';
import { authAPI } from '../../services/api';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [demoToken, setDemoToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestToken = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authAPI.forgotPassword({ email });
      setSubmitted(true);
      if (res.data?.demo_reset_token) {
        setDemoToken(res.data.demo_reset_token);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to process password reset request.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authAPI.resetPassword({ token: demoToken, new_password: newPassword });
      setResetSuccess(true);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to reset password. Token may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative selection:bg-[#111111] selection:text-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <Link to="/" className="flex items-center justify-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#111111] flex items-center justify-center shadow-sm">
            <Home className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-[#111111] uppercase">
            GRUHA ANWESH
          </span>
        </Link>
        <h2 className="text-center text-xl font-semibold text-[#111111] tracking-tight">
          Password Recovery
        </h2>
        <p className="mt-2 text-center text-xs text-[#737373]">
          Generate a secure, time-bounded verification token to reset your password.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <div className="bg-white border border-[#EAEAEA] py-8 px-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] rounded-2xl sm:px-10">
          
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#DC2626]/10 border border-[#DC2626]/30 flex items-start space-x-2.5 text-xs text-[#DC2626]">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {resetSuccess ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-12 h-12 rounded-full bg-[#636B2F]/20 border border-[#636B2F] mx-auto flex items-center justify-center text-[#636B2F]">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#3D4127]">Password Successfully Updated</h3>
              <p className="text-xs text-[#636B2F]">
                Your account credentials have been updated. You may now log in to your workspace.
              </p>
              <Link
                to="/login"
                className="inline-block px-6 py-2.5 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-medium transition-colors"
              >
                Proceed to Sign In
              </Link>
            </div>
          ) : !submitted ? (
            <form onSubmit={handleRequestToken} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Account Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="officer@propwise.ai"
                    className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#111111] placeholder-[#737373]/70 focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-full bg-[#111111] hover:bg-[#262626] text-white font-medium text-xs transition-colors disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span>{loading ? 'Validating...' : 'Generate Reset Token'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs space-y-1">
                <span className="text-[#111111] font-semibold block">Expiring Verification Token</span>
                <p className="font-mono text-[10px] text-[#525252] break-all">{demoToken}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Set New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter at least 8 characters"
                    className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#111111] placeholder-[#737373]/70 focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-full bg-[#111111] hover:bg-[#262626] text-white font-medium text-xs transition-colors disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Updating Password...' : 'Save New Password'}
              </button>
            </form>
          )}

          <div className="mt-6 text-center text-xs text-[#737373]">
            Remember your credentials?{' '}
            <Link to="/login" className="text-[#111111] hover:underline font-semibold">
              Sign In
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
