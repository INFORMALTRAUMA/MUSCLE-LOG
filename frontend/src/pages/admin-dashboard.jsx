import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Button from '../components/ui/button';
import Loading from '../components/ui/loading';
import ErrorMessage from '../components/ui/errormessage';
import { FaTrash } from 'react-icons/fa';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const res = await api.get('/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data.users);
    } catch (err) {
      setError('Failed to fetch users');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (uid) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    setDeleting(uid);
    try {
      const token = localStorage.getItem('adminToken');
      await api.delete(`/admin/users/${uid}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Refetch users after deletion for accuracy
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user');
    }
    setDeleting('');
  };

  if (loading) return <Loading />;

  // Responsive: Table on md+, styled cards on mobile
  return (
    <div className="max-w-4xl mx-auto p-4">
      <h2 className="text-3xl font-extrabold mb-8 text-center text-yellow-400 tracking-tight drop-shadow">Admin Dashboard</h2>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {/* Table for md+ screens */}
      <div className="hidden md:block">
        <div className="rounded-xl shadow-2xl border border-gray-800 bg-gray-950 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-800 text-sm">
            <thead className="bg-gray-900 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 text-left font-bold text-yellow-300 uppercase tracking-wider">UID</th>
                <th className="px-4 py-3 text-left font-bold text-yellow-300 uppercase tracking-wider">Email</th>
                <th className="px-4 py-3 text-left font-bold text-yellow-300 uppercase tracking-wider">Mobile</th>
                <th className="px-4 py-3 text-left font-bold text-yellow-300 uppercase tracking-wider">Display Name</th>
                <th className="px-4 py-3 text-left font-bold text-yellow-300 uppercase tracking-wider">Active</th>
                <th className="px-4 py-3 text-left font-bold text-yellow-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, idx) => (
                <tr key={user.uid} className={
                  `transition-colors ${idx % 2 === 0 ? 'bg-gray-900' : 'bg-gray-800'} hover:bg-gray-700/70`
                }>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-100 font-mono text-xs">{user.uid}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-100">{user.email}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-100">{user.mobile || '-'}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-100">{user.displayName}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${user.isActive ? 'bg-green-700 text-green-200' : 'bg-red-700 text-red-200'}`}>{user.isActive ? 'Yes' : 'No'}</span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Button
                      onClick={() => handleDelete(user.uid)}
                      disabled={deleting === user.uid}
                      className={`flex items-center gap-2 px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-white font-semibold shadow transition-colors ${deleting === user.uid ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      <FaTrash className="inline-block" />
                      {deleting === user.uid ? 'Deleting...' : 'Delete'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Card layout for mobile screens */}
      <div className="md:hidden space-y-6">
        {users.map(user => (
          <div key={user.uid} className="rounded-xl shadow-xl border border-gray-800 bg-gray-950 p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-yellow-300 font-bold uppercase tracking-wider">UID</span>
              <span className="text-gray-100 break-all font-mono text-xs">{user.uid}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-yellow-300 font-bold uppercase tracking-wider">Email</span>
              <span className="text-gray-100 break-all">{user.email}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-yellow-300 font-bold uppercase tracking-wider">Mobile</span>
              <span className="text-gray-100 break-all">{user.mobile || '-'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-yellow-300 font-bold uppercase tracking-wider">Display Name</span>
              <span className="text-gray-100 break-all">{user.displayName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-yellow-300 font-bold uppercase tracking-wider">Active</span>
              <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${user.isActive ? 'bg-green-700 text-green-200' : 'bg-red-700 text-red-200'}`}>{user.isActive ? 'Yes' : 'No'}</span>
            </div>
            <div className="flex justify-end mt-3">
              <Button
                onClick={() => handleDelete(user.uid)}
                disabled={deleting === user.uid}
                className={`flex items-center gap-2 px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-white font-semibold shadow transition-colors ${deleting === user.uid ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                <FaTrash className="inline-block" />
                {deleting === user.uid ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard; 