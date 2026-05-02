import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post('/auth/send-otp', { email });
      if (response.data.success) {
        toast.success('OTP sent! Please check your email.');
        navigate('/verify-otp', { state: { email } });
      }
    } catch (error) {
      console.error('Error sending OTP:', error);
      const msg = error.response?.data?.message || 'Failed to send OTP';
      toast.error(msg);
      if (msg === 'Already registered, please login') {
        toast.error('This email is already registered. Please login or use Forgot Password.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Navbar */}
      <nav className="bg-black/90 backdrop-blur-sm border-b border-gray-800 safe-area-top">
        <div className="px-4 py-3 flex justify-center items-center">
          <span className="text-lg font-display font-bold text-white">
            <span className="text-yellow-400">✦</span> TrackEase
          </span>
        </div>
      </nav>
      
      {/* Auth Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:py-16 animate-fade-in">
        <div className="w-full max-w-md mx-auto">
          <div className="bg-secondary rounded-2xl shadow-2xl border border-gray-800 p-6 sm:p-8">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white text-center mb-2">
              Create your account
            </h2>
            <p className="text-center text-sm text-gray-400 mb-6">
              Or{' '}
              <Link to="/register-mobile" className="font-medium text-yellow-400 hover:text-yellow-300 transition-colors">
                sign up with mobile number
              </Link>
            </p>
            
            <form className="space-y-4 sm:space-y-6" onSubmit={handleEmailSubmit}>
              <div>
                <label htmlFor="email" className="sr-only">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-full w-full px-4 sm:px-5 py-3 sm:py-4 border-2 border-gray-700 placeholder-gray-400 text-white bg-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition text-base sm:text-lg"
                  placeholder="Email address"
                />
              </div>
              
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 sm:py-4 rounded-2xl bg-yellow-400 text-black font-bold text-base sm:text-lg hover:bg-yellow-300 transition-colors shadow-xl disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 touch-manipulation"
              >
                {loading ? 'Sending OTP...' : 'Continue with Email'}
              </button>
            </form>
            
            <div className="text-center mt-6">
              <p className="text-gray-400 text-sm">
                Already have an account?{' '}
                <Link to="/login" className="font-medium text-yellow-400 hover:text-yellow-300 transition-colors">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="bg-primary border-t border-secondary text-center py-4 safe-area-bottom">
        <div className="px-4">
          <span className="text-lg font-display font-bold text-light">
            <span className="text-yellow-400">✦</span> TrackEase
          </span>
          <div className="mt-1 text-xs text-gray-500">
            © 2025 TrackEase. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default RegisterPage; 