import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaBolt, FaPlusCircle, FaDumbbell, FaChevronDown, FaChevronUp, FaPlay, FaEye, FaTrash } from 'react-icons/fa';
import RecoveryTimer from '../components/workout/recoverytimer';
import backgroundVideo from '../assets/background2.mp4';
import BackgroundVideo from '../components/BackgroundVideo';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

const PlansPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [plans, setPlans] = useState([]);
  const [newPlanName, setNewPlanName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastWorkout, setLastWorkout] = useState(null);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [modalPlan, setModalPlan] = useState(null);
  const { user } = useAuth();
  const [plansCollapsed, setPlansCollapsed] = useState(true);
  const [planIdToDelete, setPlanIdToDelete] = useState(null);
  
  // Get muscle name and plan ID from URL query parameters
  const searchParams = new URLSearchParams(location.search);
  const muscleName = searchParams.get('muscle') || 'Workout';
  const planId = searchParams.get('plan');

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await api.get('/workout-plans');
        // Filter plans based on the selected muscle group
        const filteredPlans = response.data.filter(plan => plan.muscleGroup === muscleName);
        setPlans(filteredPlans);
      } catch (error) {
        setError('Failed to load workout plans');
        toast.error('Failed to load workout plans');
        console.error('Error fetching plans:', error);
      } finally {
        setLoading(false);
      }
    };

    const fetchLastWorkout = async () => {
      try {
        const response = await api.get('/workouts');
        const workouts = response.data;
        
        // Get the most recent workout for this muscle group
        const lastWorkout = workouts
          .filter(workout => workout.muscleGroup === muscleName)
          .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))[0];
        
        setLastWorkout(lastWorkout);
      } catch (error) {
        console.error('Error fetching last workout:', error);
      }
    };

    fetchPlans();
    fetchLastWorkout();
  }, [muscleName, user]);

  const handleAddPlan = async (e) => {
    e.preventDefault();
    if (!newPlanName.trim()) {
      toast.error('Please enter a plan name');
      return;
    }

    try {
      console.log('Attempting to create plan:', {
        name: newPlanName.trim(),
        muscleGroup: muscleName
      });
      console.log('Auth header:', api.defaults.headers.common['Authorization']);
      
      const { data } = await api.post('/workout-plans', {
        name: newPlanName.trim(),
        muscleGroup: muscleName
      });
      
      console.log('Plan created successfully:', data);
      setPlans([...plans, data]);
      setNewPlanName('');
      toast.success('Workout plan added');
    } catch (error) {
      console.error('Error creating plan:', error);
      console.error('Error response:', error.response);
      toast.error(error.response?.data?.message || 'Failed to add workout plan');
    }
  };

  const handleStartPlan = (planId) => {
    if (window.confirm('Are you sure you want to start this session?')) {
      navigate(`/workout/plan/${planId}?muscle=${encodeURIComponent(muscleName)}`);
    }
  };

  const handleDeletePlan = async (planId) => {
    try {
      await api.delete(`/workout-plans/${planId}`);
      setPlans(plans.filter(plan => plan._id !== planId));
      toast.success('Plan deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete plan');
    }
  };

  const handleViewPlan = async (plan) => {
    try {
      // Fetch the last workout for this plan
      const { data } = await api.get(`/workouts/last?planId=${encodeURIComponent(plan._id)}`);
      setModalPlan({
        name: data.name,
        exercises: data.exercises,
        note: data.note || ''
      });
      setShowPlanModal(true);
    } catch (error) {
      setModalPlan({
        name: plan.name,
        exercises: [],
        noWorkout: true,
        note: ''
      });
      setShowPlanModal(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#121b2f] text-white">
        <div className="flex-grow flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#4f46e5]"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-[#121b2f] text-white">
        <div className="flex-grow flex items-center justify-center p-4">
          <div className="text-center p-4 bg-red-900/50 rounded-lg w-full max-w-sm">
            <p className="text-xl">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-[#4f46e5] rounded hover:bg-[#4338ca] w-full sm:w-auto"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-start p-2 sm:p-4 bg-black text-gray-300 relative overflow-hidden">
      {/* Video Background */}
      <BackgroundVideo src={backgroundVideo} />
      
      {/* Overlay for readability */}
      <div className="fixed top-0 left-0 w-full h-full bg-black/80 md:bg-black/70 z-10 pointer-events-none" />
      <main className="bg-gray-950 rounded-xl w-full max-w-md p-4 sm:p-6 space-y-6 shadow-xl border border-gray-900 relative z-20">
        {/* Top Icon and Muscle Name */}
        <header className="flex flex-col items-center space-y-1 pt-3 sm:pt-4">
          <div className="bg-yellow-400 w-12 h-12 rounded-full flex items-center justify-center shadow-md">
            <FaBolt className="text-black text-xl" />
          </div>
          <h1 className="text-white text-xl sm:text-2xl font-bold tracking-wide uppercase">{muscleName} Training</h1>
          <p className="text-gray-400 text-center text-xs sm:text-sm">Start a new workout session</p>
        </header>

        {/* Recovery Time Section */}
        {lastWorkout && (
          <section aria-label="Recovery Time" className="flex flex-col items-center space-y-1">
            <RecoveryTimer 
              lastTrained={lastWorkout.completedAt} 
              muscleGroup={muscleName}
            />
          </section>
        )}

        {/* Add Plan Section */}
        <section aria-label="Add Workout Plan" className="space-y-3">
          <div className="flex items-center space-x-2 text-yellow-400">
            <FaPlusCircle className="text-xl sm:text-2xl" />
            <h2 className="text-md sm:text-lg font-semibold text-white uppercase">Add Workout Plan</h2>
          </div>
          <form
            className="w-full flex flex-col sm:flex-row gap-3 mb-4 items-center"
            onSubmit={(e) => {
              e.preventDefault();
              handleAddPlan(e);
            }}
          >
            <input
              type="text"
              value={newPlanName}
              onChange={(e) => setNewPlanName(e.target.value)}
              className="flex-grow min-w-0 px-4 py-3 rounded-xl border border-yellow-400 bg-gray-900 text-white font-semibold text-base transition-colors focus:border-yellow-300 focus:bg-black focus:outline-none focus:shadow-[0_0_8px_#ffe066] placeholder-yellow-200"
              placeholder="Enter workout plan name"
              maxLength={100}
              required
            />
            <button
              type="submit"
              className="w-full sm:w-auto bg-yellow-400 text-black rounded-xl px-8 py-3 font-semibold text-base cursor-pointer shadow-md hover:bg-yellow-300 hover:shadow-lg transition-all duration-200 h-[44px] border border-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-300 transform hover:scale-[1.02] whitespace-nowrap"
            >
              Add Plan
            </button>
          </form>
        </section>

        {/* Plans Display Section */}
        <section aria-label="My Workout Plans" className="space-y-3">
          <button
            type="button"
            className="flex items-center space-x-2 text-yellow-400 w-full focus:outline-none"
            onClick={() => setPlansCollapsed((prev) => !prev)}
            aria-expanded={!plansCollapsed}
            aria-controls="plans-list"
            style={{ background: "none", border: 0, padding: 0 }}
          >
            <FaDumbbell className="text-xl sm:text-2xl" />
            <h2 className="text-md sm:text-lg font-semibold text-white uppercase flex-1 text-left">My Workout Plans</h2>
            {plansCollapsed ? <FaChevronDown className="text-lg" /> : <FaChevronUp className="text-lg" />}
          </button>
          <div
            id="plans-list"
            className={`transition-all duration-500 overflow-hidden ${plansCollapsed ? 'max-h-0 opacity-0' : 'max-h-[1000px] opacity-100'}`}
            style={{ willChange: 'max-height, opacity' }}
          >
            {plans.length === 0 ? (
              <div className="text-center text-gray-400 my-8">
                <p className="text-lg">No workout plans found.</p>
                <p className="text-sm">Start by adding a workout plan!</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {plans.map(plan => (
                  <li
                    key={plan._id}
                    className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl shadow border border-gray-800 px-3 py-2 mb-2 flex flex-col"
                  >
                    <span className="font-bold text-white text-base break-words w-full mb-2">
                      {plan.name}
                    </span>
                    <div className="flex flex-col gap-2 w-full sm:flex-row sm:gap-2">
                      <button
                        onClick={() => handleStartPlan(plan._id)}
                        className="flex items-center justify-center bg-yellow-400 text-black rounded-full shadow hover:scale-105 active:scale-95 transition-transform border border-yellow-300 focus:ring-2 focus:ring-yellow-300 px-3 py-2 font-bold w-full sm:w-auto"
                        aria-label="Start Session"
                        title="Start Session"
                      >
                        <FaBolt className="text-lg mr-1" />
                        Start
                      </button>
                      <button
                        onClick={() => handleViewPlan(plan)}
                        className="flex items-center justify-center bg-gray-800 text-yellow-400 rounded-full shadow hover:scale-105 active:scale-95 transition-transform border border-gray-700 focus:ring-2 focus:ring-yellow-300 px-3 py-2 font-bold w-full sm:w-auto"
                        aria-label="View Plan"
                        title="View Plan"
                      >
                        <FaDumbbell className="text-lg mr-1" />
                        View
                      </button>
                      <button
                        onClick={() => setPlanIdToDelete(plan._id)}
                        className="flex items-center justify-center bg-red-500 text-white rounded-full shadow hover:scale-105 active:scale-95 transition-transform border border-red-600 focus:ring-2 focus:ring-red-300 px-3 py-2 font-bold w-full sm:w-auto"
                        aria-label="Delete Plan"
                        title="Delete Plan"
                      >
                        <FaTrash className="text-lg mr-1" />
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>

      <footer className="mt-4 text-center text-gray-500 text-xs sm:text-sm select-none">
        © 2024 Workout Progress Tracker
      </footer>

      {/* Plan Modal */}
      {showPlanModal && modalPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="bg-[#1e293b] rounded-xl shadow-lg p-4 sm:p-6 w-full max-w-xs sm:max-w-lg relative">
            <button
              className="absolute top-2 right-2 text-gray-400 hover:text-white text-2xl"
              onClick={() => setShowPlanModal(false)}
              aria-label="Close"
            >
              &times;
            </button>
            <h3 className="text-xl font-bold text-white mb-4 text-center">Workout Plan: {modalPlan.name}</h3>
            {modalPlan.note && !modalPlan.noWorkout && (
              <div className="mb-4 p-3 bg-yellow-100/10 border-l-4 border-yellow-400 rounded">
                <div className="text-yellow-300 font-bold mb-1">Workout Note</div>
                <div className="text-yellow-100 whitespace-pre-line text-sm">{modalPlan.note}</div>
              </div>
            )}
            {modalPlan.noWorkout ? (
              <div className="text-center text-gray-400">No previous workout found for this plan.</div>
            ) : modalPlan.exercises && modalPlan.exercises.length > 0 ? (
              <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                {modalPlan.exercises.map((exercise, i) => (
                  <div key={exercise._id || i} className="mb-2">
                    <div className="font-semibold text-white mb-1">{exercise.name}</div>
                    <table className="w-full border-collapse mb-2">
                      <thead>
                        <tr className="bg-primary">
                          <th className="py-1 px-2 text-white text-xs">Set</th>
                          <th className="py-1 px-2 text-white text-xs">Reps</th>
                          <th className="py-1 px-2 text-white text-xs">Weight (kg)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(exercise.sets || []).map((set, idx) => (
                          <tr key={idx} className="even:bg-dark">
                            <td className="py-1 px-2 text-center text-white text-xs">{set.setNumber || idx + 1}</td>
                            <td className="py-1 px-2 text-center text-gray-300 text-xs">{set.reps || '-'}</td>
                            <td className="py-1 px-2 text-center text-gray-300 text-xs">{set.weight || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-400">No exercises in this plan.</div>
            )}
          </div>
        </div>
      )}

      {planIdToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="bg-gray-900 rounded-xl shadow-lg p-6 w-full max-w-xs text-center border border-gray-700">
            <h3 className="text-lg font-bold text-white mb-4">Delete Plan</h3>
            <p className="text-gray-300 mb-6">Are you sure you want to delete this plan?</p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setPlanIdToDelete(null)}
                className="px-4 py-2 rounded bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleDeletePlan(planIdToDelete);
                  setPlanIdToDelete(null);
                }}
                className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600 transition-all font-semibold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlansPage;