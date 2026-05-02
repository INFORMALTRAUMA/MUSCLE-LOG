import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaBolt, FaHeartbeat, FaPlusCircle, FaDumbbell } from 'react-icons/fa';
import api from '../api/axios';
import { toast } from 'react-hot-toast';
import RecoveryTimer from '../components/workout/recoverytimer';
import backgroundVideo from '../assets/background2.mp4';
import { useAuth } from '../context/AuthContext';
import BackgroundVideo from '../components/BackgroundVideo';

const normalize = (str) => str.toLowerCase().replace(/\s+/g, '');

const CompoundLiftTrainingPage = () => {
  const navigate = useNavigate();
  const { liftName } = useParams();
  const [plans, setPlans] = useState([]);
  const [newPlanName, setNewPlanName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recovery, setRecovery] = useState(null);
  const [compoundLift, setCompoundLift] = useState(null);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [modalPlan, setModalPlan] = useState(null);
  const { user } = useAuth();

  // Fetch all lifts and find the current one
  useEffect(() => {
    const fetchLiftAndData = async () => {
      setLoading(true);
      setError(null);
      try {
        // 1. Fetch all compound lifts
        const liftsRes = await api.get('/compound-lifts');
        const lifts = liftsRes.data;
        const currentLift = lifts.find(l => normalize(l.name) === normalize(liftName));
        setCompoundLift(currentLift);
        if (!currentLift) {
          setError('Compound lift not found');
          setLoading(false);
          return;
        }
        // 2. Fetch all plans and filter by compoundLiftId
        const plansRes = await api.get('/workout-plans');
        const filteredPlans = plansRes.data.filter(plan => plan.compoundLiftId === currentLift._id);
        setPlans(filteredPlans);
        // 3. Fetch recovery data for this lift
        const recRes = await api.get('/compound-lifts/with-last-session-sets');
        const recData = recRes.data.find(r => normalize(r.name) === normalize(liftName));
        setRecovery(recData);
      } catch (err) {
        setError('Failed to load data');
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchLiftAndData();
  }, [liftName, user]);

  // Refetch plans and recovery after adding/deleting a plan
  const refetchPlansAndRecovery = async () => {
    if (!compoundLift) return;
    try {
      const plansRes = await api.get('/workout-plans');
      const filteredPlans = plansRes.data.filter(plan => plan.compoundLiftId === compoundLift._id);
      setPlans(filteredPlans);
      const recRes = await api.get('/compound-lifts/with-last-session-sets');
      const recData = recRes.data.find(r => normalize(r.name) === normalize(liftName));
      setRecovery(recData);
    } catch (err) {
      // ignore
    }
  };

  const handleAddPlan = async (e) => {
    e.preventDefault();
    if (!newPlanName.trim() || !compoundLift) {
      toast.error('Please enter a plan name');
      return;
    }
    try {
      const { data } = await api.post('/workout-plans', {
        name: newPlanName.trim(),
        compoundLiftId: compoundLift._id
      });
      setNewPlanName('');
      toast.success('Workout plan added');
      await refetchPlansAndRecovery();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add workout plan');
    }
  };

  const handleStartPlan = (planId) => {
    if (window.confirm('Are you sure you want to start this session?')) {
      navigate(`/workout/plan/${planId}?lift=${encodeURIComponent(liftName)}`);
    }
  };

  const handleDeletePlan = async (planId) => {
    try {
      await api.delete(`/workout-plans/${planId}`);
      toast.success('Plan deleted successfully!');
      await refetchPlansAndRecovery();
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
        {/* Top Icon and Lift Name */}
        <header className="flex flex-col items-center space-y-1 pt-3 sm:pt-4">
          <div className="bg-yellow-400 w-12 h-12 rounded-full flex items-center justify-center shadow-md">
            <FaBolt className="text-black text-xl" />
          </div>
          <h1 className="text-white text-xl sm:text-2xl font-bold tracking-wide uppercase">{liftName} Training</h1>
          <p className="text-gray-400 text-center text-xs sm:text-sm">Start a new workout session</p>
        </header>

        {/* Recovery Time Section */}
        {recovery && (
          <section aria-label="Recovery Time" className="flex flex-col items-center space-y-1">
            <RecoveryTimer 
              lastTrained={recovery.lastTrained} 
              muscleGroup={liftName}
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
            onSubmit={handleAddPlan}
          >
            <input
              type="text"
              value={newPlanName}
              onChange={(e) => setNewPlanName(e.target.value)}
              className="flex-grow min-w-0 px-4 py-3 rounded-xl border border-yellow-400 bg-gray-900 text-white font-semibold text-base transition-colors focus:border-yellow-300 focus:bg-black focus:outline-none focus:shadow-[0_0_8px_#ffe066] placeholder-yellow-200"
              placeholder="Enter workout plan name"
              maxLength={100}
            />
            <button
              type="submit"
              className="bg-yellow-400 text-black rounded-xl px-6 font-bold text-base cursor-pointer shadow-md hover:bg-yellow-300 hover:shadow-lg transition-all h-[44px] border border-yellow-300"
            >
              Add Plan
            </button>
          </form>
        </section>

        {/* My Workout Plans Section */}
        <section aria-label="My Workout Plans" className="space-y-2">
          <div className="flex items-center space-x-2 text-yellow-400 mb-2">
            <FaHeartbeat className="text-lg" />
            <h2 className="text-md font-semibold text-white uppercase">My Workout Plans</h2>
          </div>
          {plans.length === 0 ? (
            <div className="text-gray-400 text-center">No plans found. Add a plan to get started!</div>
          ) : (
            plans.map(plan => (
              <div key={plan._id} className="flex items-center bg-gray-900 rounded-lg p-3 mb-2 gap-3">
                <span className="font-bold text-white bg-gray-800 rounded px-3 py-1 mr-2 uppercase">{plan.name}</span>
                <button
                  className="bg-yellow-400 text-black rounded px-3 py-1 font-semibold text-sm mr-2 hover:bg-yellow-300"
                  onClick={() => handleStartPlan(plan._id)}
                >
                  Start Session
                </button>
                <button
                  className="bg-blue-700 text-white rounded px-3 py-1 font-semibold text-sm mr-2 hover:bg-blue-800"
                  onClick={() => handleViewPlan(plan)}
                >
                  View Plan
                </button>
                <button
                  className="bg-red-600 text-white rounded px-3 py-1 font-semibold text-sm hover:bg-red-700"
                  onClick={() => handleDeletePlan(plan._id)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </section>
      </main>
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
    </div>
  );
};

export default CompoundLiftTrainingPage; 