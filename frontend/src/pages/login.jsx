import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth, isProfileIncomplete } from '../context/AuthContext';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signInWithMobileOrEmail } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!identifier || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const data = await signInWithMobileOrEmail(identifier, password);
      const currentUser = data?.user;
      if (isProfileIncomplete(currentUser)) {
        navigate('/profile', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to sign in';
      if (
        msg === 'Invalid email or password' ||
        msg === 'Invalid mobile number or password'
      ) {
        toast.error('Invalid email/mobile or password. Please try again or use Forgot Password.');
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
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
              Sign in to your account
            </h2>
            <p className="text-center text-sm text-gray-400 mb-6">
              Or{' '}
              <Link to="/register" className="font-medium text-yellow-400 hover:text-yellow-300 transition-colors">
                create a new account
              </Link>
            </p>
            
            <form className="space-y-4 sm:space-y-6" onSubmit={handleLogin}>
              <div>
                <label htmlFor="identifier" className="sr-only">Email or Mobile Number</label>
                <input
                  id="identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="rounded-full w-full px-4 sm:px-5 py-3 sm:py-4 border-2 border-gray-700 placeholder-gray-400 text-white bg-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition text-base sm:text-lg"
                  placeholder="Email or Mobile Number"
                />
              </div>
              
              <div className="relative">
                <label htmlFor="password" className="sr-only">Password</label>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rounded-full w-full px-4 sm:px-5 py-3 sm:py-4 pr-12 sm:pr-14 border-2 border-gray-700 placeholder-gray-400 text-white bg-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition text-base sm:text-lg"
                  placeholder="Password"
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute inset-y-0 right-0 pr-4 sm:pr-5 flex items-center text-gray-400 hover:text-yellow-400 transition-colors"
                >
                  {showPassword ? <FaEyeSlash className="h-5 w-5 sm:h-6 sm:w-6" /> : <FaEye className="h-5 w-5 sm:h-6 sm:w-6" />}
                </button>
              </div>
              
              <div className="flex justify-end mb-2">
                <Link to="/forgot-password" className="text-yellow-400 hover:text-yellow-300 text-sm font-medium transition-colors">
                  Forgot Password?
                </Link>
              </div>
              
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 sm:py-4 rounded-2xl bg-yellow-400 text-black font-bold text-base sm:text-lg hover:bg-yellow-300 transition-colors shadow-xl disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 touch-manipulation"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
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

export default LoginPage; 