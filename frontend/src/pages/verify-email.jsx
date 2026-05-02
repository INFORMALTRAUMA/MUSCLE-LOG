import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from '../api/axios';
import toast from 'react-hot-toast';

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const [verifying, setVerifying] = useState(true);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get('token');
      
      if (!token) {
        setError('No verification token provided');
        setVerifying(false);
        return;
      }

      try {
        const response = await axios.post('/auth/verify-email', { token });
        
        if (response.data.success) {
          setVerified(true);
          toast.success('Email verified successfully!');
        } else {
          setError(response.data.message || 'Verification failed');
        }
      } catch (error) {
        console.error('Email verification error:', error);
        setError(error.response?.data?.message || 'Verification failed');
      } finally {
        setVerifying(false);
      }
    };

    verifyEmail();
  }, [searchParams]);

  if (verifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 px-2 py-8 sm:px-4 sm:py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-white text-lg">Verifying your email...</p>
        </div>
      </div>
    );
  }

  if (verified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 px-2 py-8 sm:px-4 sm:py-12">
        <div className="max-w-md w-full space-y-8 text-center bg-secondary rounded-2xl shadow-2xl border border-gray-800 p-6 sm:p-8">
          <div>
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-3xl font-extrabold text-white">
              Email Verified!
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Your email has been successfully verified. You can now sign in to your account.
            </p>
          </div>
          <div className="space-y-4">
            <button
              onClick={() => navigate('/login')}
              className="w-full flex justify-center py-4 px-4 rounded-2xl shadow-xl text-lg font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 active:scale-95"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full flex justify-center py-4 px-4 rounded-2xl shadow-xl text-lg font-bold text-white bg-gray-800 border-2 border-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 active:scale-95"
            >
              Go to Home
            </button>
          </div>
          <footer className="px-4 py-4 bg-primary border-t border-secondary text-center text-xs text-gray-500 sticky bottom-0 z-40 mt-4" style={{WebkitBottomInset:'env(safe-area-inset-bottom)'}}>
            <span className="text-lg font-display font-bold text-light">
              <span className="text-yellow-400">✦</span> TrackEase
            </span>
            <div className="mt-1">© 2025 TrackEase. All rights reserved.</div>
          </footer>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-2 py-8 sm:px-4 sm:py-12">
      <div className="max-w-md w-full space-y-8 text-center bg-secondary rounded-2xl shadow-2xl border border-gray-800 p-6 sm:p-8">
        <div>
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
            <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-3xl font-extrabold text-white">
            Verification Failed
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            {error || 'Unable to verify your email address. The verification link may be invalid or expired.'}
          </p>
        </div>
        <div className="space-y-4">
          <button
            onClick={() => navigate('/register')}
            className="w-full flex justify-center py-4 px-4 rounded-2xl shadow-xl text-lg font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 active:scale-95"
          >
            Register Again
          </button>
          <button
            onClick={() => navigate('/login')}
            className="w-full flex justify-center py-4 px-4 rounded-2xl shadow-xl text-lg font-bold text-white bg-gray-800 border-2 border-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 active:scale-95"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate('/')}
            className="w-full flex justify-center py-4 px-4 rounded-2xl shadow-xl text-lg font-bold text-gray-400 bg-gray-900 border-2 border-gray-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 active:scale-95"
          >
            Go to Home
          </button>
        </div>
        <footer className="px-4 py-4 bg-primary border-t border-secondary text-center text-xs text-gray-500 sticky bottom-0 z-40 mt-4" style={{WebkitBottomInset:'env(safe-area-inset-bottom)'}}>
          <span className="text-lg font-display font-bold text-light">
            <span className="text-yellow-400">✦</span> TrackEase
          </span>
          <div className="mt-1">© 2025 TrackEase. All rights reserved.</div>
        </footer>
      </div>
    </div>
  );
};

export default VerifyEmailPage; 