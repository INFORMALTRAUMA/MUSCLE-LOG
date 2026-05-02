import React from 'react';
import Header from './header';
import Footer from './footer';

const AuthLayout = ({ title, subtitle, children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-dark text-white p-4">
      <Header title={title} subtitle={subtitle} />
      <main className="flex-grow flex items-center justify-center">
        <div className="w-full max-w-md bg-dark-card p-6 rounded-lg shadow-lg">
          {children}
        </div>
      </main>
      <Footer
        onProgressClick={() => console.log('Navigate to progress')}
        onLogoutClick={() => console.log('Logout user')}
      />
    </div>
  );
};

export default AuthLayout;
