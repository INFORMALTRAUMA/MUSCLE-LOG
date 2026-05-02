import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChartLine, FaRuler, FaBars, FaUser, FaSignOutAlt, FaEdit, FaQuestionCircle } from 'react-icons/fa';
import Header from '../components/ui/header';
import api from '../api/axios';
import { toast } from 'react-hot-toast';
import MuscleGrid from '../components/dashboard/musclegrid';
import backgroundVideo from '../assets/background.mp4';
import { useAuth } from '../context/AuthContext';
import BackgroundVideo from '../components/BackgroundVideo';

// Custom hook for muscle API logic
function useMuscles(user) {
  const [muscles, setMuscles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMuscles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const musclesRes = await api.get('/muscles');
      const validMuscles = musclesRes.data.filter(muscle => muscle.name && muscle.name.trim() !== '');
      setMuscles(validMuscles);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load muscles');
    } finally {
      setLoading(false);
    }
  }, []);

  const addMuscle = async (name) => {
    if (!name.trim()) {
      toast.error('Please enter a muscle group name');
      return;
    }
    try {
      const { data } = await api.post('/muscles', { name });
      setMuscles(prev => [...prev, data]);
      toast.success('Muscle group added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add muscle group');
    }
  };

  const deleteMuscle = async (id) => {
    try {
      await api.delete(`/muscles/${id}`);
      setMuscles(prev => prev.filter(muscle => muscle._id !== id));
      toast.success('Muscle group removed');
    } catch (err) {
      toast.error('Failed to delete muscle group');
    }
  };

  useEffect(() => {
    fetchMuscles();
  }, [fetchMuscles]);

  return { muscles, loading, error, addMuscle, deleteMuscle, refetch: fetchMuscles };
}

const DashboardPage = () => {
  const { user, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [editMode, setEditMode] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // Only call useMuscles if user is loaded
  const { muscles, loading, error, addMuscle, deleteMuscle, refetch } = (!authLoading && user) ? useMuscles(user) : { muscles: [], loading: true, error: null, addMuscle: () => {}, deleteMuscle: () => {}, refetch: () => {} };

  // Add handler: save to backend, then refetch
  const handleAddMuscle = async (name) => {
    if (!authLoading && user) {
      await addMuscle(name);
      refetch();
    }
  };

  // Delete handler: delete from backend, then refetch
  const handleDeleteMuscle = async (id) => {
    if (!authLoading && user) {
      await deleteMuscle(id);
      refetch();
    }
  };

  // Add handler for logout
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (authLoading || loading || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-black text-white">
        <Header title="Loading..." />
        <div className="flex-grow flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-black text-white">
        <Header title="Error" />
        <div className="flex-grow flex items-center justify-center p-4">
          <div className="text-center p-4 bg-red-900/50 rounded-xl w-full max-w-sm border border-red-400">
            <p className="text-xl font-display font-bold">{error}</p>
            <button 
              onClick={refetch}
              className="mt-4 px-4 py-2 bg-yellow-400 text-black rounded-full font-medium hover:bg-yellow-300 transition-colors w-full sm:w-auto shadow"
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
      <div 
        className="absolute top-4 right-4 z-30 flex flex-col items-end"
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
      <div className="relative z-20 pb-[env(safe-area-inset-bottom)]">
        <Header title="✦ MUSCLE LOG" />
        <main className="flex-grow flex flex-col items-center justify-center px-1 py-1 sm:px-2 sm:py-3">
          <div className="w-full max-w-xs sm:max-w-2xl md:max-w-3xl mx-auto flex flex-col gap-2 sm:gap-3">
            <MuscleGrid
              initialMuscles={muscles}
              onMuscleClick={name => navigate(`/plans?muscle=${encodeURIComponent(name)}`)}
              editMode={editMode}
              onDeleteMuscle={muscle => handleDeleteMuscle(muscle._id)}
              onAddMuscle={handleAddMuscle}
            />
            <button
              type="button"
              className="w-full py-2 sm:py-2 rounded-xl bg-yellow-400 text-black font-display font-semibold text-sm sm:text-base shadow-md hover:bg-yellow-300 transition-all flex flex-col items-center mb-1 sm:mb-2 mt-1 tracking-wide border border-yellow-300 active:scale-95"
              onClick={() => navigate('/compound-lifts')}
            >
              <span>Compound Lifts</span>
              <span className="text-xs text-gray-800 mt-0.5 font-normal">Bench, Squat, Deadlift</span>
            </button>
            <div className="flex items-center justify-center gap-1 sm:gap-2 mt-2 mb-2">
              <span className="font-semibold text-xs sm:text-sm text-white">Edit Mode</span>
              <label className="relative w-8 h-4 sm:w-10 sm:h-5 flex-shrink-0 cursor-pointer" htmlFor="editModeToggle">
                <input
                  type="checkbox"
                  id="editModeToggle"
                  checked={editMode}
                  onChange={e => setEditMode(e.target.checked)}
                  className="sr-only peer"
                />
                <span className={`absolute inset-0 rounded-full transition-colors duration-200 border border-gray-600 ${editMode ? 'bg-yellow-400 border-yellow-400' : 'bg-gray-700'}`}></span>
                <span 
                  className={`absolute top-0.5 left-0.5 w-3 h-3 sm:w-4 sm:h-4 bg-white rounded-full shadow transition-transform duration-200 ${editMode ? 'translate-x-4 sm:translate-x-5' : ''}`}
                ></span>
              </label>
            </div>
            <nav className="w-full flex flex-col gap-1 sm:gap-2 mt-2 pt-1 pb-[env(safe-area-inset-bottom)]">
              <button
                onClick={() => navigate('/progress')}
                className="w-full py-2 sm:py-2 rounded-xl bg-gray-900 text-yellow-400 font-medium text-xs sm:text-sm shadow-inner hover:bg-gray-800 hover:text-yellow-300 transition-all border border-gray-800 flex items-center gap-1 sm:gap-2 pl-2 sm:pl-3"
              >
                <FaChartLine className="text-base text-gray-400" />
                <span>Progress</span>
              </button>
              <button
                onClick={() => navigate('/measurements')}
                className="w-full py-2 sm:py-2 rounded-xl bg-gray-900 text-yellow-400 font-medium text-xs sm:text-sm shadow-inner hover:bg-gray-800 hover:text-yellow-300 transition-all border border-gray-800 flex items-center gap-1 sm:gap-2 pl-2 sm:pl-3"
              >
                <FaRuler className="text-base text-gray-400" />
                <span>Measurements</span>
              </button>
            </nav>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
