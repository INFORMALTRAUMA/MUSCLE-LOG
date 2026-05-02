import React, { useState } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import FormInput from '../components/ui/forminput';
import Button from '../components/ui/button';
import ErrorMessage from '../components/ui/errormessage';
import { FaUserShield, FaLock } from 'react-icons/fa';

const AdminLogin = () => {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/admin/login', { id, password });
      // Store the JWT returned from backend
      localStorage.setItem('adminToken', res.data.token);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-950 to-black px-2 py-8">
      <div className="w-full max-w-md bg-gray-900 rounded-2xl shadow-2xl border border-gray-800 p-8 flex flex-col gap-6">
        <h2 className="text-3xl font-extrabold text-yellow-400 text-center mb-2 tracking-tight drop-shadow flex items-center justify-center gap-2">
          <FaUserShield className="inline-block mb-1" /> Admin Login
        </h2>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="admin-id" className="block text-sm font-medium text-gray-300 mb-1">Admin ID</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><FaUserShield /></span>
              <input
                id="admin-id"
                name="admin-id"
                type="text"
                autoComplete="username"
                required
                value={id}
                onChange={e => setId(e.target.value)}
                className="pl-10 pr-4 py-3 w-full rounded-lg border-2 border-gray-700 bg-gray-950 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition text-lg"
                placeholder="Enter admin ID"
              />
            </div>
          </div>
          <div>
            <label htmlFor="admin-password" className="block text-sm font-medium text-gray-300 mb-1">Password</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><FaLock /></span>
              <input
                id="admin-password"
                name="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="pl-10 pr-4 py-3 w-full rounded-lg border-2 border-gray-700 bg-gray-950 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition text-lg"
                placeholder="Enter password"
              />
            </div>
          </div>
          <Button type="submit" className="w-full py-3 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-lg shadow-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 flex items-center justify-center gap-2">
            <FaUserShield className="inline-block" /> Sign in
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin; 