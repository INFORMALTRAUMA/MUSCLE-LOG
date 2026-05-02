import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from '../api/axios';
import toast from 'react-hot-toast';

const VerifySMSOTPPage = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [mobile, setMobile] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const inputRefs = useRef([]);

  useEffect(() => {
    // Get mobile from location state
    const mobileFromState = location.state?.mobile;
    
    if (!mobileFromState) {
      toast.error('Please enter your mobile number first');
      navigate('/register-mobile');
      return;
    }
    
    setMobile(mobileFromState);
    setCountdown(30); // 30 seconds countdown for resend
    // Focus first input on mount
    setTimeout(() => {
      if (inputRefs.current[0]) inputRefs.current[0].focus();
    }, 100);
  }, [location, navigate]);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      toast.error('Please enter the complete 6-digit OTP');
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post('/auth/verify-sms-otp', { mobile, otp: otpString });
      if (response.data.success) {
        toast.success('Mobile number verified successfully!');
        navigate('/set-password-mobile', { state: { mobile, verified: true } });
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      toast.error(error.response?.data?.message || 'Failed to verify OTP');
      setOtp(['', '', '', '', '', '']);
      if (inputRefs.current[0]) inputRefs.current[0].focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0) return;
    
    setResendLoading(true);
    try {
      const response = await axios.post('/auth/resend-sms-otp', { mobile });
      
      if (response.data.success) {
        toast.success('New OTP sent! Please check your phone.');
        setCountdown(30); // Reset countdown
      }
    } catch (error) {
      console.error('Error resending OTP:', error);
      toast.error(error.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResendLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return; // Only allow single digit
    const newOtp = [...otp];
    newOtp[index] = value.replace(/\D/g, '');
    setOtp(newOtp);
    // Auto-focus next input
    if (value && index < 5) {
      if (inputRefs.current[index + 1]) inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      if (inputRefs.current[index - 1]) inputRefs.current[index - 1].focus();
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
      <main className="flex-1 flex items-center justify-center px-2 py-2 sm:px-2 sm:py-4 animate-fade-in">
        <div className="w-full max-w-sm sm:max-w-md bg-secondary rounded-2xl shadow-2xl border border-gray-800 p-3 sm:p-4 mx-1">
          <h2 className="text-xl sm:text-2xl font-display font-bold text-white text-center mb-2">Verify your mobile number</h2>
          <p className="text-center text-xs text-gray-400 mb-3">
            We've sent a verification code to {mobile}
          </p>
          <form className="space-y-3" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-2 text-center">
                Enter verification code
              </label>
              <div className="flex justify-center space-x-1 sm:space-x-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={el => inputRefs.current[index] = el}
                    id={`otp-${index}`}
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={e => handleOtpChange(index, e.target.value)}
                    onKeyDown={e => handleKeyDown(index, e)}
                    className="w-8 h-8 sm:w-10 sm:h-10 text-center text-base font-bold text-white bg-gray-800 border-2 border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition shadow-lg"
                    placeholder="•"
                    inputMode="numeric"
                    pattern="[0-9]*"
                  />
                ))}
              </div>
            </div>
            <button
              type="submit"
              disabled={loading || otp.join('').length !== 6}
              className="w-full py-2 rounded-xl bg-yellow-400 text-black font-bold text-sm hover:bg-yellow-300 transition-colors shadow-xl disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
          </form>
          <div className="text-center space-y-2 mt-3">
            <div>
              <button
                type="button"
                onClick={handleResendOTP}
                disabled={countdown > 0 || resendLoading}
                className="text-yellow-400 hover:text-yellow-300 text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {resendLoading ? 'Sending...' : countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
              </button>
            </div>
            <div>
              <button
                onClick={() => navigate('/register-mobile')}
                className="text-gray-400 hover:text-white text-xs font-medium"
              >
                Change mobile number
              </button>
            </div>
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
    </div>
  );
};

export default VerifySMSOTPPage; 