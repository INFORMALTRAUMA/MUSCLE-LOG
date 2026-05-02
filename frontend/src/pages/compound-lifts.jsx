import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/ui/header';
import backgroundVideo from '../assets/background2.mp4';
import api from '../api/axios';
import { toast } from 'react-hot-toast';
import CompoundLiftGrid from '../components/dashboard/compoundliftgrid';
import { useAuth } from '../context/AuthContext';
import { FaBars, FaUser, FaSignOutAlt } from 'react-icons/fa';
import BackgroundVideo from '../components/BackgroundVideo';

function useCompoundLifts(user) {
  const [lifts, setLifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLifts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/compound-lifts');
      setLifts(res.data);
    } catch (err) {
      setError('Failed to load compound lifts');
    } finally {
      setLoading(false);
    }
  };

  const addLift = async (name) => {
    if (!name.trim()) {
      toast.error('Please enter a lift name');
      return;
    }
    try {
      const { data } = await api.post('/compound-lifts', { name });
      setLifts(prev => [...prev, data]);
      toast.success('Compound lift added');
    } catch (err) {
      toast.error('Failed to add compound lift');
    }
  };

  const deleteLift = async (id) => {
    try {
      await api.delete(`/compound-lifts/${id}`);
      setLifts(prev => prev.filter(lift => lift._id !== id));
      toast.success('Compound lift removed');
    } catch (err) {
      toast.error('Failed to delete compound lift');
    }
  };

  useEffect(() => {
    fetchLifts();
  }, [user]);

  return { lifts, loading, error, addLift, deleteLift, refetch: fetchLifts };
}

export default function CompoundLiftsPage() {
  const navigate = useNavigate();
  const [editMode, setEditMode] = useState(false);
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const { lifts, loading, error, addLift, deleteLift, refetch } = useCompoundLifts(user);

  const handleAddLift = async (name) => {
    await addLift(name);
  };

  const handleDeleteLift = async (id) => {
    await deleteLift(id);
  };

  const handleLiftClick = (lift) => {
    navigate(`/compound-lifts/${encodeURIComponent(lift.name)}`);
  };

  const handleLogout = async () => {
    await (user?.logout ? user.logout() : null);
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#12182b] text-white">
        <Header title="Loading..." />
        <div className="flex-grow flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#4a43f9]"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-[#12182b] text-white">
        <Header title="Error" />
        <div className="flex-grow flex items-center justify-center p-4">
          <div className="text-center p-4 bg-red-900/50 rounded-lg w-full max-w-sm">
            <p className="text-xl">{error}</p>
            <button 
              onClick={refetch}
              className="mt-4 px-4 py-2 bg-[#4a43f9] rounded hover:bg-[#5c54ff] w-full sm:w-auto"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-black text-white relative overflow-hidden">
      {/* Hamburger Menu (now User Icon Menu) */}
      <div className="absolute top-4 right-4 z-30 flex flex-col items-end"
        onMouseEnter={() => setMenuOpen(true)}
        onMouseLeave={() => setMenuOpen(false)}
      >
        <button
          className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          aria-label="Open menu"
        >
          {/* Replace hamburger with user icon */}
          <FaUser className="text-2xl text-yellow-400" />
        </button>
        {menuOpen && (
          <div className="mt-2 w-48 bg-gray-900 rounded-lg shadow-lg border border-gray-700 py-2">
            <button
              className="w-full flex items-center px-4 py-2 text-white hover:bg-gray-800 transition-colors"
              onClick={() => {
                setMenuOpen(false);
                navigate('/profile');
              }}
            >
              <FaUser className="mr-2 text-yellow-400" /> View Profile
            </button>
            <button
              className="w-full flex items-center px-4 py-2 text-white hover:bg-gray-800 transition-colors"
              onClick={handleLogout}
            >
              <FaSignOutAlt className="mr-2 text-red-400" /> Logout
            </button>
          </div>
        )}
      </div>
      {/* Video Background */}
      <BackgroundVideo src={backgroundVideo} />
      
      {/* Overlay for readability */}
      <div className="fixed top-0 left-0 w-full h-full bg-black/80 md:bg-black/70 z-10 pointer-events-none" />
      {/* Content above overlay */}
      <div className="relative z-20">
        <Header title="COMPOUND LIFTS" />
        <main className="flex-grow p-4 sm:p-6 flex flex-col items-center w-full">
          <div className="w-full max-w-2xl sm:max-w-3xl md:max-w-4xl flex-grow flex flex-col items-center gap-6">
            {/* Edit Mode Toggle */}
            <div className="flex items-center justify-center gap-3 mb-4 w-full">
              <span className="font-semibold text-base text-white">Edit Mode</span>
              <label className="relative w-12 h-6 flex-shrink-0 cursor-pointer" htmlFor="editModeToggle">
                <input
                  type="checkbox"
                  id="editModeToggle"
                  checked={editMode}
                  onChange={e => setEditMode(e.target.checked)}
                  className="sr-only peer"
                />
                <span className={`absolute inset-0 rounded-full transition-colors duration-200 border border-gray-600 ${editMode ? 'bg-yellow-400 border-yellow-400' : 'bg-gray-700'}`}></span>
                <span 
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${editMode ? 'translate-x-6' : ''}`}
                ></span>
              </label>
            </div>

            {/* Lifts Grid or Empty State */}
            <CompoundLiftGrid
              lifts={lifts}
              editMode={editMode}
              onDeleteLift={handleDeleteLift}
              onLiftClick={handleLiftClick}
              onAddLift={handleAddLift}
              loading={loading}
              error={error}
            />

            {/* Progress Page Button */}
            <button
              className="w-full py-4 rounded-xl bg-yellow-400 text-black font-display font-semibold text-lg shadow-md hover:bg-yellow-300 transition-all flex flex-col items-center mb-4 mt-2 tracking-wide border border-yellow-300 active:scale-95"
              onClick={() => navigate('/compound-lift-progress')}
            >
              <span>Compound Lift Progress</span>
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
