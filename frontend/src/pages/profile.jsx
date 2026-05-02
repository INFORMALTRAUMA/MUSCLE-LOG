import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  // Redirect to login if not authenticated
  if (!user) {
    navigate('/login');
    return null;
  }
  const [name, setName] = useState(user?.name || '');
  const [age, setAge] = useState(user?.age || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [height, setHeight] = useState(user?.height || '');
  const [photo, setPhoto] = useState(null); // File object
  const [photoPreview, setPhotoPreview] = useState(user?.photoURL || '');
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !age || !gender || !height) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    let photoURL = user?.photoURL || '';
    if (photo) {
      // Convert image to base64 string
      const toBase64 = file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
      });
      photoURL = await toBase64(photo);
    }
    try {
      const response = await axios.put('/auth/profile', { name, age, gender, height, photoURL });
      if (response.data.success) {
        setUser({ ...user, name, age, gender, height, photoURL });
        console.log('PROFILE UPDATED USER:', { ...user, name, age, gender, height, photoURL }); // <-- Debug log
        toast.success('Profile updated!');
        setEditMode(false);
        setPhoto(null);
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black px-1 py-2 sm:px-2 sm:py-4">
      <div className="w-full max-w-xs sm:max-w-md bg-secondary rounded-2xl shadow-2xl border border-gray-800 p-2 sm:p-4">
        <h2 className="text-base sm:text-xl font-bold text-white mb-2 text-center">Your Profile</h2>
        {!editMode ? (
          <div className="space-y-2">
            <div className="flex flex-col items-center mb-1">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="Profile" className="w-14 h-14 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-yellow-400 shadow mb-1" />
              ) : (
                <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-gray-700 flex items-center justify-center text-xl sm:text-2xl text-gray-400 mb-1">
                  <span>👤</span>
                </div>
              )}
            </div>
            <div>
              <label className="block text-gray-300 mb-0.5 text-xs sm:text-sm">Email / Mobile</label>
              <div className="w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700 text-xs sm:text-base">{user?.email || user?.mobile || '-'}</div>
            </div>
            <div>
              <label className="block text-gray-300 mb-0.5 text-xs sm:text-sm">Name</label>
              <div className="w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700 text-xs sm:text-base">{user?.name || '-'}</div>
            </div>
            <div>
              <label className="block text-gray-300 mb-0.5 text-xs sm:text-sm">Age</label>
              <div className="w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700 text-xs sm:text-base">{user?.age || '-'}</div>
            </div>
            <div>
              <label className="block text-gray-300 mb-0.5 text-xs sm:text-sm">Gender</label>
              <div className="w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700 text-xs sm:text-base">{user?.gender || '-'}</div>
            </div>
            <div>
              <label className="block text-gray-300 mb-0.5 text-xs sm:text-sm">Height (cm)</label>
              <div className="w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700 text-xs sm:text-base">{user?.height || '-'}</div>
            </div>
            <button
              className="w-full py-1.5 rounded-2xl bg-yellow-400 text-black font-bold text-sm sm:text-base hover:bg-yellow-300 transition-colors shadow-xl disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 mt-1"
              onClick={() => setEditMode(true)}
            >
              Edit Profile
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-2">
            <div className="flex flex-col items-center mb-1">
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" className="w-14 h-14 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-yellow-400 shadow mb-1" />
              ) : (
                <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-gray-700 flex items-center justify-center text-xl sm:text-2xl text-gray-400 mb-1">
                  <span>👤</span>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                className="mt-1 text-xs sm:text-sm text-gray-300"
                onChange={handlePhotoChange}
              />
              <span className="text-xs text-gray-400">(Optional) Upload profile picture</span>
            </div>
            <div>
              <label className="block text-gray-300 mb-0.5 text-xs sm:text-sm">Email / Mobile</label>
              <input
                type="text"
                className="w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-xs sm:text-base"
                value={user?.email || user?.mobile || ''}
                disabled
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-0.5 text-xs sm:text-sm">Name</label>
              <input
                type="text"
                className="w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-xs sm:text-base"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-0.5 text-xs sm:text-sm">Age</label>
              <input
                type="number"
                className="w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-xs sm:text-base"
                value={age}
                onChange={e => setAge(e.target.value)}
                min={0}
                required
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-0.5 text-xs sm:text-sm">Gender</label>
              <select
                className="w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-xs sm:text-base"
                value={gender}
                onChange={e => setGender(e.target.value)}
                required
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-300 mb-0.5 text-xs sm:text-sm">Height (cm)</label>
              <input
                type="number"
                className="w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-xs sm:text-base"
                value={height}
                onChange={e => setHeight(e.target.value)}
                min={0}
                required
              />
            </div>
            <div className="flex gap-1">
              <button
                type="submit"
                className="flex-1 py-1.5 rounded-2xl bg-yellow-400 text-black font-bold text-sm sm:text-base hover:bg-yellow-300 transition-colors shadow-xl disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                className="flex-1 py-1.5 rounded-2xl bg-gray-700 text-white font-bold text-sm sm:text-base hover:bg-gray-600 transition-colors shadow-xl disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                onClick={() => setEditMode(false)}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProfilePage; 