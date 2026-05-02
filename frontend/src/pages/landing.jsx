import React from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-black text-white antialiased min-h-screen flex flex-col">
      {/* Mobile Navigation */}
      <nav className="sticky top-0 z-50 bg-black/90 backdrop-blur-sm border-b border-gray-800 md:hidden">
        <div className="px-4 py-3 flex justify-between items-center">
          <span className="text-lg font-display font-bold text-white">
            <span className="text-yellow-400">✦</span> TrackEase
          </span>
        </div>
      </nav>

      {/* Desktop Navigation */}
      <nav className="hidden md:block sticky top-0 z-50 bg-black/90 backdrop-blur-sm border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center">
          <span className="text-xl font-display font-bold text-white">
            <span className="text-yellow-400">✦</span> TrackEase
          </span>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex-1 px-4 sm:px-6 py-12 md:py-20 max-w-2xl mx-auto w-full text-center bg-black flex flex-col justify-center">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-white leading-tight animate-fade-in">
          Train Hard. <br className="md:hidden"/>
          <span className="bg-gradient-to-r from-yellow-400 via-yellow-300 to-cyan-400 bg-clip-text text-transparent">Track Easy.</span>
        </h1>
        <p className="mt-4 text-base sm:text-lg text-gray-300 max-w-md mx-auto animate-fade-in" style={{animationDelay: '0.1s'}}>
          Your gym progress, simplified. Built for the <span className="text-cyan-400">lazy but ambitious</span>.
        </p>
        <div className="mt-8 flex flex-col gap-4 animate-fade-in w-full max-w-xs mx-auto sm:flex-row sm:justify-center sm:gap-3" style={{animationDelay: '0.2s'}}>
          <button 
            onClick={() => navigate('/register')}
            className="px-8 py-4 rounded-2xl bg-yellow-400 text-black font-semibold text-lg shadow-xl w-full transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-yellow-300"
          >
            Get Started
          </button>
          <button 
            onClick={() => navigate('/login')}
            className="px-8 py-4 rounded-2xl border-2 border-gray-600 text-white font-semibold text-lg w-full shadow-xl transition-all duration-200 hover:border-cyan-400 hover:text-cyan-400 active:scale-95 focus:outline-none focus:ring-2 focus:ring-cyan-400"
          >
            Login
          </button>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="px-2 sm:px-6 py-8 md:py-16 bg-gradient-to-b from-primary to-secondary w-full flex-1">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-light mb-2">
              Designed for <span className="text-gold">Effortless</span> Tracking
            </h2>
            <p className="text-gray-400 max-w-md mx-auto text-sm sm:text-base">
              Everything you need to monitor progress without the busywork
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
            {/* Feature 1 */}
            <div className="feature-card bg-secondary rounded-2xl p-6 min-h-[120px] flex flex-col items-start border border-gray-800 hover:border-gold/30 shadow-lg transition-all duration-300 active:scale-[0.98]">
              <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                </svg>
              </div>
              <h3 className="text-lg font-display font-semibold text-light mb-1">Smart Muscle Dashboard</h3>
              <p className="text-sm text-gray-400">Visualize recovery timers, training frequency, and muscle balance at a glance.</p>
            </div>
            {/* Feature 2 */}
            <div className="feature-card bg-secondary rounded-2xl p-6 min-h-[120px] flex flex-col items-start border border-gray-800 hover:border-teal/30 shadow-lg transition-all duration-300 active:scale-[0.98]">
              <div className="w-12 h-12 rounded-xl bg-teal/10 flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                </svg>
              </div>
              <h3 className="text-lg font-display font-semibold text-light mb-1">One-Tap Session Logging</h3>
              <p className="text-sm text-gray-400">Record exercises with a single tap. Automatic timers and set tracking.</p>
            </div>
            {/* Feature 3 */}
            <div className="feature-card bg-secondary rounded-2xl p-6 min-h-[120px] flex flex-col items-start border border-gray-800 hover:border-gold/30 shadow-lg transition-all duration-300 active:scale-[0.98]">
              <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
              </div>
              <h3 className="text-lg font-display font-semibold text-light mb-1">Progress Analytics</h3>
              <p className="text-sm text-gray-400">See growth trends, weak points, and undertraining alerts with beautiful graphs.</p>
            </div>
            {/* Feature 4 */}
            <div className="feature-card bg-secondary rounded-2xl p-6 min-h-[120px] flex flex-col items-start border border-gray-800 hover:border-teal/30 shadow-lg transition-all duration-300 active:scale-[0.98]">
              <div className="w-12 h-12 rounded-xl bg-teal/10 flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"></path>
                </svg>
              </div>
              <h3 className="text-lg font-display font-semibold text-light mb-1">Body Comparison</h3>
              <p className="text-sm text-gray-400">Side-by-side photo comparisons with measurement tracking and BMI analysis.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full px-4 sm:px-6 py-4 bg-primary border-t border-secondary mt-auto pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-2 md:mb-0">
              <span className="text-lg font-display font-bold text-light">
                <span className="text-gold">✦</span> TrackEase
              </span>
              <span className="text-xs text-gray-500">by Informal Trauma</span>
            </div>
          </div>
          <div className="pt-2 border-t border-secondary text-center text-xs text-gray-500">
            <p>© 2025 TrackEase. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage; 