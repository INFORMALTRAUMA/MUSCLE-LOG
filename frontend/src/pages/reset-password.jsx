import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import axios from '../api/axios';
import toast from 'react-hot-toast';

const ResetPasswordPage = () => {
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const identifier = location.state?.identifier || '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!otp || !newPassword) {
      toast.error('Please enter the OTP and new password');
      return;
    }
    setLoading(true);
    try {
      const payload = identifier.includes('@')
        ? { email: identifier, otp, newPassword }
        : { mobile: identifier, otp, newPassword };
      const response = await axios.post('/auth/reset-password', payload);
      if (response.data.success) {
        toast.success('Password reset successful! Please login.');
        navigate('/login');
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to reset password';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col justify-between">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-black/90 backdrop-blur-sm border-b border-gray-800">
        <div className="px-4 py-3 flex justify-center items-center">
          <span className="text-lg font-display font-bold text-white">
            <span className="text-yellow-400">✦</span> TrackEase
          </span>
        </div>
      </nav>
      {/* Auth Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-12 animate-fade-in">
        <div className="w-full max-w-md bg-secondary rounded-2xl shadow-2xl border border-gray-800 p-8">
          <h2 className="text-3xl font-display font-bold text-white text-center mb-2">Reset Password</h2>
          <p className="text-center text-sm text-gray-400 mb-6">
            Enter the OTP sent to your email or mobile and set a new password.
          </p>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="otp" className="sr-only">OTP</label>
              <input
                id="otp"
                name="otp"
                type="text"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="rounded-full w-full px-5 py-4 border-2 border-gray-700 placeholder-gray-400 text-white bg-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition text-lg sm:text-xl"
                placeholder="Enter OTP"
              />
            </div>
            <div>
              <label htmlFor="newPassword" className="sr-only">New Password</label>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="rounded-full w-full px-5 py-4 border-2 border-gray-700 placeholder-gray-400 text-white bg-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition text-lg sm:text-xl"
                placeholder="New Password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-yellow-400 text-black font-bold text-lg sm:text-xl hover:bg-yellow-300 transition-colors shadow-xl disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
          <div className="text-center mt-6">
            <p className="text-gray-400 text-sm">
              Back to{' '}
              <Link to="/login" className="font-medium text-yellow-400 hover:text-yellow-300 transition-colors">Sign in</Link>
            </p>
          </div>
        </div>
      </main>
      {/* Footer */}
      <footer className="px-4 py-4 bg-primary border-t border-secondary text-center text-xs text-gray-500 sticky bottom-0 z-40" style={{WebkitBottomInset:'env(safe-area-inset-bottom)'}}>
        <span className="text-lg font-display font-bold text-light">
          <span className="text-yellow-400">✦</span> TrackEase
        </span>
        <div className="mt-1">© 2025 TrackEase. All rights reserved.</div>
      </footer>
    </div>
  );
};

export default ResetPasswordPage; 