import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=email, 2=otp+newpass
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState(''); // demo only

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email) { toast.error('Please enter your email'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      toast.success('OTP sent! Check your email (or see below for demo).');
      if (data.resetToken) setResetToken(data.resetToken); // demo
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally { setLoading(false); }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) { toast.error('Passwords do not match'); return; }
    if (newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { email, otp, newPassword });
      toast.success('Password reset successful! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally { setLoading(false); }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-green-100 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="text-5xl mb-3">🔐</div>
            <h1 className="text-2xl font-bold text-gray-800">
              {step === 1 ? 'Forgot Password?' : 'Reset Password'}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {step === 1 ? 'Enter your email to receive a reset OTP' : 'Enter the OTP and your new password'}
            </p>
          </div>

          <div className="card shadow-lg">
            {step === 1 ? (
              <form onSubmit={handleSendOTP} className="space-y-4">
                <div>
                  <label className="label">Email Address</label>
                  <input type="email" className="input" placeholder="you@example.com"
                    value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
                <button type="submit" disabled={loading}
                  className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2">
                  {loading ? <span className="spinner" /> : null}
                  {loading ? 'Sending...' : 'Send Reset OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                {/* Demo OTP display */}
                {resetToken && (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
                    <p className="font-medium text-yellow-700">Demo Mode - Your OTP:</p>
                    <p className="text-2xl font-bold text-yellow-800 tracking-widest text-center mt-1">{resetToken}</p>
                    <p className="text-xs text-yellow-600 mt-1">In production, this OTP will be sent to your email.</p>
                  </div>
                )}

                <div>
                  <label className="label">Email</label>
                  <input type="email" className="input bg-gray-50" value={email} disabled />
                </div>
                <div>
                  <label className="label">Enter OTP</label>
                  <input type="text" className="input text-center text-lg tracking-widest font-bold"
                    placeholder="000000" maxLength={6} value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} required />
                </div>
                <div>
                  <label className="label">New Password</label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} className="input pr-12"
                      placeholder="Min. 6 characters" value={newPassword}
                      onChange={e => setNewPassword(e.target.value)} minLength={6} required />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm min-h-0">
                      {showPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="label">Confirm New Password</label>
                  <div className="relative">
                    <input type={showConfirm ? 'text' : 'password'} className="input pr-12"
                      placeholder="Re-enter password" value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)} minLength={6} required />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm min-h-0">
                      {showConfirm ? '🙈' : '👁️'}
                    </button>
                  </div>
                  {confirmPassword && newPassword !== confirmPassword && (
                    <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                  )}
                  {confirmPassword && newPassword === confirmPassword && confirmPassword.length >= 6 && (
                    <p className="text-xs text-green-600 mt-1">Passwords match</p>
                  )}
                </div>
                <button type="submit" disabled={loading || newPassword !== confirmPassword}
                  className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2">
                  {loading ? <span className="spinner" /> : null}
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
                <button type="button" onClick={() => { setStep(1); setOtp(''); setResetToken(''); }}
                  className="w-full text-center text-sm text-gray-500 hover:text-primary-600 min-h-0">
                  ← Back to email step
                </button>
              </form>
            )}

            <p className="text-center text-sm text-gray-500 mt-4">
              Remember your password?{' '}
              <Link to="/login" className="text-primary-600 font-medium hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
