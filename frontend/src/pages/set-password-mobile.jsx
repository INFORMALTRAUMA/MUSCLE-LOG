import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import axios from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { isProfileIncomplete } from '../context/AuthContext';

const SetPasswordMobilePage = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mobile, setMobile] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Get mobile from location state
    const mobileFromState = location.state?.mobile;
    const verified = location.state?.verified;
    
    if (!mobileFromState || !verified) {
      toast.error('Please verify your mobile number first');
      navigate('/register-mobile');
      return;
    }
    
    setMobile(mobileFromState);
  }, [location, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!password || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/auth/register-mobile', { mobile, password });
      
      if (response.data.success) {
        // Set the token in axios headers
        axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
        toast.success('Account created successfully!');
        if (isProfileIncomplete(response.data.user)) {
          navigate('/profile');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast.error(error.response?.data?.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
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
      <main className="flex-1 flex items-center justify-center px-2 py-8 sm:px-4 sm:py-12 animate-fade-in">
        <div className="w-full max-w-md bg-secondary rounded-2xl shadow-2xl border border-gray-800 p-6 sm:p-8">
          <h2 className="text-3xl font-display font-bold text-white text-center mb-2">Set your password</h2>
          <p className="text-center text-sm text-gray-400 mb-6">Create a strong password for your account</p>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="relative">
              <label htmlFor="password" className="sr-only">Password</label>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-full w-full px-5 py-4 pr-14 border-2 border-gray-700 placeholder-gray-400 text-white bg-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition text-lg sm:text-xl"
                placeholder="Password"
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute inset-y-0 right-0 pr-5 flex items-center text-gray-400 hover:text-yellow-400 text-xl"
              >
                {showPassword ? <FaEyeSlash className="h-6 w-6" /> : <FaEye className="h-6 w-6" />}
              </button>
            </div>
            <div className="relative">
              <label htmlFor="confirmPassword" className="sr-only">Confirm Password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="rounded-full w-full px-5 py-4 pr-14 border-2 border-gray-700 placeholder-gray-400 text-white bg-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition text-lg sm:text-xl"
                placeholder="Confirm Password"
              />
              <button
                type="button"
                onClick={toggleConfirmPasswordVisibility}
                className="absolute inset-y-0 right-0 pr-5 flex items-center text-gray-400 hover:text-yellow-400 text-xl"
              >
                {showConfirmPassword ? <FaEyeSlash className="h-6 w-6" /> : <FaEye className="h-6 w-6" />}
              </button>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-yellow-400 text-black font-bold text-lg sm:text-xl hover:bg-yellow-300 transition-colors shadow-xl disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
          <div className="text-center mt-6">
            <button
              onClick={() => navigate('/login')}
              className="text-gray-400 hover:text-white text-sm"
            >
              Already have an account? <span className="text-yellow-400 hover:text-yellow-300 transition-colors">Sign in</span>
            </button>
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

export default SetPasswordMobilePage; 