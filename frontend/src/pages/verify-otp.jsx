import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from '../api/axios';
import toast from 'react-hot-toast';

const VerifyOTPPage = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [email, setEmail] = useState('');
  const [shake, setShake] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const inputRefs = useRef([]);

  // Detect mobile device
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    // Get email from location state or query params
    const emailFromState = location.state?.email;
    const emailFromParams = new URLSearchParams(location.search).get('email');
    const emailToUse = emailFromState || emailFromParams;
    
    if (!emailToUse) {
      toast.error('No email provided');
      navigate('/register');
      return;
    }
    
    setEmail(emailToUse);
  }, [location, navigate]);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Auto-submit when all digits are filled
  useEffect(() => {
    const otpString = otp.join('');
    if (otpString.length === 6 && !loading) {
      // Small delay for better UX
      const timer = setTimeout(() => {
        handleVerifyOTP();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [otp]);

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return; // Only allow single digit
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = inputRefs.current[index + 1];
      if (nextInput) {
        nextInput.focus();
        nextInput.select();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = inputRefs.current[index - 1];
      if (prevInput) {
        prevInput.focus();
        prevInput.select();
      }
    }
  };

  const handleVerifyOTP = async () => {
    const otpString = otp.join('');
    
    if (otpString.length !== 6) {
      toast.error('Please enter the complete 6-digit OTP');
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/auth/verify-otp', {
        email,
        otp: otpString
      });

      if (response.data.success) {
        setSuccess(true);
        toast.success('Email verified successfully!');
        // Navigate to password setup page after animation
        setTimeout(() => {
          navigate('/set-password', { 
            state: { 
              email,
              verified: true 
            } 
          });
        }, 1500);
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      toast.error(error.response?.data?.message || 'Failed to verify OTP');
      setShake(true);
      setTimeout(() => setShake(false), 500);
      // Clear OTP on error
      setOtp(['', '', '', '', '', '']);
      // Focus first input
      const firstInput = inputRefs.current[0];
      if (firstInput) firstInput.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0) return;
    
    setResendLoading(true);
    try {
      const response = await axios.post('/auth/resend-otp', { email });
      
      if (response.data.success) {
        toast.success('New OTP sent successfully!');
        setCountdown(30); // 30 second cooldown
        setOtp(['', '', '', '', '', '']); // Clear OTP
        // Focus first input
        const firstInput = inputRefs.current[0];
        if (firstInput) firstInput.focus();
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
      toast.error(error.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResendLoading(false);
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

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-2 py-2 sm:px-2 sm:py-4 md:py-4 lg:py-6 animate-fade-in">
        <div className={`w-full max-w-sm sm:max-w-md transition-all duration-500 ${shake ? 'animate-shake' : ''} ${success ? 'scale-105' : ''}`}>
          <div className="bg-secondary rounded-2xl shadow-2xl border border-gray-800 p-3 sm:p-4 md:p-6 mx-1">
            {/* Header */}
            <div className="text-center mb-3 sm:mb-4">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-white mb-1 leading-tight">
                {success ? 'Email Verified! 🎉' : 'Verify your email'}
              </h2>
              <p className="text-xs sm:text-xs text-gray-400 mb-1 px-1">
                We've sent a 6-digit verification code to
              </p>
              <p className="text-yellow-400 font-semibold text-xs sm:text-xs break-all px-1">
                {email}
              </p>
            </div>
            
            {/* OTP Input Section */}
            {!success && (
              <div className="space-y-2 sm:space-y-3">
                <div>
                  <label className="block text-xs sm:text-xs font-medium text-gray-300 mb-2 sm:mb-2 text-center">
                    Enter verification code
                  </label>
                  <div className="flex justify-center space-x-1 sm:space-x-2 md:space-x-2">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => (inputRefs.current[index] = el)}
                        type="text"
                        maxLength="1"
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        className={`w-8 h-8 sm:w-10 sm:h-10 md:w-10 md:h-10 text-center text-base sm:text-lg md:text-lg font-bold text-white bg-gray-900 border-2 border-gray-700 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300 shadow-lg touch-manipulation ${
                          digit ? 'border-yellow-400 bg-gray-800' : 'hover:border-gray-600'
                        }`}
                        placeholder="•"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        autoComplete="one-time-code"
                      />
                    ))}
                  </div>
                </div>

                {/* Verify Button */}
                <button
                  onClick={handleVerifyOTP}
                  disabled={loading || otp.join('').length !== 6}
                  className="w-full py-2 sm:py-2 rounded-xl sm:rounded-2xl bg-yellow-400 text-black font-bold text-sm sm:text-base md:text-lg hover:bg-yellow-300 transition-colors shadow-xl disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 touch-manipulation min-h-[36px] sm:min-h-[40px]"
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-xs sm:text-sm">Verifying...</span>
                    </div>
                  ) : (
                    'Verify Email'
                  )}
                </button>

                {/* Resend OTP */}
                <div className="text-center pt-1">
                  <p className="text-xs sm:text-xs text-gray-400 mb-1">
                    Didn't receive the code?
                  </p>
                  <button
                    onClick={handleResendOTP}
                    disabled={resendLoading || countdown > 0}
                    className="text-yellow-400 hover:text-yellow-300 text-xs sm:text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation py-1 px-2 rounded-lg hover:bg-yellow-400/10"
                  >
                    {resendLoading 
                      ? 'Sending...' 
                      : countdown > 0 
                        ? `Resend in ${countdown}s` 
                        : 'Resend OTP'
                    }
                  </button>
                </div>

                {/* Back to Register */}
                <div className="text-center pt-1">
                  <button
                    onClick={() => navigate('/register')}
                    className="text-gray-400 hover:text-white text-xs sm:text-xs font-medium transition-colors flex items-center justify-center space-x-2 mx-auto py-1 px-2 rounded-lg hover:bg-white/5 touch-manipulation"
                  >
                    <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    <span>Back to registration</span>
                  </button>
                </div>
              </div>
            )}

            {/* Success State */}
            {success && (
              <div className="text-center space-y-2 sm:space-y-3">
                <div className="mx-auto w-10 h-10 sm:w-12 sm:h-12 bg-yellow-400 rounded-full flex items-center justify-center animate-bounce">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-display font-bold text-white mb-1">Email Verified!</h3>
                  <p className="text-xs sm:text-sm text-gray-400">Redirecting to password setup...</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-3 sm:px-4 py-3 sm:py-4 bg-primary border-t border-secondary text-center text-xs text-gray-500" style={{WebkitBottomInset:'env(safe-area-inset-bottom)'}}>
        <span className="text-base sm:text-lg font-display font-bold text-light">
          <span className="text-yellow-400">✦</span> TrackEase
        </span>
        <div className="mt-1 text-xs">© 2025 TrackEase. All rights reserved.</div>
      </footer>

      {/* Custom CSS for animations and mobile optimizations */}
      {/* Removed <style> tag. Custom CSS moved to index.css */}
    </div>
  );
};

export default VerifyOTPPage; 