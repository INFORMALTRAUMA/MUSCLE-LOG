import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios';
import toast from 'react-hot-toast';

const RegisterMobilePage = () => {
  const [mobile, setMobile] = useState('');
  const [loading, setLoading] = useState(false);
  const { signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleMobileSubmit = async (e) => {
    e.preventDefault();
    if (!mobile) {
      toast.error('Please enter your mobile number');
      return;
    }
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(mobile.replace(/[\s\-+]/g, ''))) {
      toast.error('Please enter a valid 10-digit Indian mobile number');
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post('/auth/send-sms-otp', { mobile });
      if (response.data.success) {
        toast.success('SMS OTP sent! Please check your phone.');
        navigate('/verify-sms-otp', { state: { mobile } });
      }
    } catch (error) {
      console.error('Error sending SMS OTP:', error);
      const msg = error.response?.data?.message || 'Failed to send SMS OTP';
      toast.error(msg);
      if (msg === 'Already registered, please login') {
        toast.error('This mobile number is already registered. Please login or use Forgot Password.');
      }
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
          <h2 className="text-3xl font-display font-bold text-white text-center mb-2">Create your account</h2>
          <p className="text-center text-sm text-gray-400 mb-6">
            Or{' '}
            <Link to="/register" className="font-medium text-yellow-400 hover:text-yellow-300 transition-colors">sign up with email</Link>
          </p>
          <form className="space-y-6" onSubmit={handleMobileSubmit}>
            <div>
              <label htmlFor="mobile" className="sr-only">Mobile number</label>
              <input
                id="mobile"
                name="mobile"
                type="tel"
                autoComplete="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="rounded-full w-full px-5 py-4 border-2 border-gray-700 placeholder-gray-400 text-white bg-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition text-lg sm:text-xl"
                placeholder="Enter 10-digit mobile number"
                maxLength="10"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-yellow-400 text-black font-bold text-lg sm:text-xl hover:bg-yellow-300 transition-colors shadow-xl disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
            >
              {loading ? 'Sending OTP...' : 'Continue with Mobile'}
            </button>
          </form>
          <div className="text-center mt-6">
            <p className="text-gray-400 text-sm">
              Already have an account?{' '}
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

export default RegisterMobilePage; 