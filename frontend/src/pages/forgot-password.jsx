import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from '../api/axios';
import toast from 'react-hot-toast';

const ForgotPasswordPage = () => {
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier) {
      toast.error('Please enter your email or mobile number');
      return;
    }
    setLoading(true);
    try {
      const payload = identifier.includes('@')
        ? { email: identifier }
        : { mobile: identifier };
      const response = await axios.post('/auth/forgot-password', payload);
      if (response.data.success) {
        toast.success('OTP sent! Please check your email or SMS.');
        navigate('/reset-password', { state: { identifier } });
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to send OTP';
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
          <h2 className="text-3xl font-display font-bold text-white text-center mb-2">Forgot Password</h2>
          <p className="text-center text-sm text-gray-400 mb-6">
            Enter your email or mobile number to receive an OTP for password reset.
          </p>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="identifier" className="sr-only">Email or Mobile</label>
              <input
                id="identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="rounded-full w-full px-5 py-4 border-2 border-gray-700 placeholder-gray-400 text-white bg-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition text-lg sm:text-xl"
                placeholder="Email or Mobile Number"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-yellow-400 text-black font-bold text-lg sm:text-xl hover:bg-yellow-300 transition-colors shadow-xl disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
            >
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
          <div className="text-center mt-6">
            <p className="text-gray-400 text-sm">
              Remembered your password?{' '}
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

export default ForgotPasswordPage; 