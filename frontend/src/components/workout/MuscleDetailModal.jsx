import { useEffect, useState } from 'react';
import RecoveryTimer from './recoverytimer';
import { FaTimes, FaDumbbell, FaEye } from 'react-icons/fa';
import api from '../../api/axios';
import SessionDetailsModal from './SessionDetailsModal';
import { useAuth } from '../../context/AuthContext';

const PlanDetailModal = ({ plan, onClose }) => (
  <div className="fixed inset-0 z-60 flex items-center justify-center bg-black bg-opacity-60 px-2">
    <div className="bg-[#232946] rounded-xl w-full max-w-md p-5 shadow-lg border border-[#4a43f9] max-h-[90vh] overflow-y-auto relative">
      <button
        className="absolute top-3 right-3 text-gray-400 hover:text-white"
        onClick={onClose}
      >
        <FaTimes size={22} />
      </button>
      <h2 className="text-xl font-bold text-white mb-2">{plan.name}</h2>
      <div className="text-sm text-blue-300 mb-2">Muscle Group: {plan.muscleGroup}</div>
      <div>
        <h3 className="text-md font-semibold text-white mb-1">Exercises</h3>
        {plan.exercises && plan.exercises.length > 0 ? (
          <ul className="list-disc ml-5">
            {plan.exercises.map((ex, idx) => (
              <li key={idx} className="text-gray-200">
                {ex.name} {ex.sets && ex.sets.length > 0 && (
                  <span className="text-xs text-gray-400 ml-2">({ex.sets.length} sets)</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-gray-400">No exercises in this plan.</div>
        )}
      </div>
    </div>
  </div>
);

const MuscleDetailModal = ({ muscleName, onClose }) => {
  const [recovery, setRecovery] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [planModal, setPlanModal] = useState({ open: false, plan: null });
  const [sessionModal, setSessionModal] = useState({ open: false, session: null });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch all muscle recovery data
        const recRes = await api.get('/muscles/with-last-session-sets');
        const muscleRec = recRes.data.find(m => m.name === muscleName);
        setRecovery(muscleRec);
        // Fetch all workout history and filter for this muscle
        const histRes = await api.get('/workout-history');
        const allHistory = histRes.data.workoutHistory || histRes.data;
        setHistory(allHistory.filter(h => h.muscleGroup === muscleName));
      } catch (err) {
        setError('Failed to load muscle data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [muscleName]);

  const handleViewPlan = async (planId) => {
    if (!planId) return;
    try {
      const { data } = await api.get(`/workout-plans/${planId}`);
      setPlanModal({ open: true, plan: data });
    } catch (err) {
      setPlanModal({ open: true, plan: { name: 'Not found', muscleGroup: '', exercises: [] } });
    }
  };

  const handleViewSession = (session) => {
    setSessionModal({ open: true, session });
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 px-2 sm:px-4">
        <div className="relative bg-[#1e293b] rounded-2xl w-full max-w-md p-4 sm:p-8 shadow-xl border border-[#4a43f9] fade-in-modal max-h-[90vh] overflow-y-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
          <button
            className="sticky top-4 right-4 float-right z-10 bg-slate-800/70 hover:bg-slate-700 text-slate-300 hover:text-red-400 rounded-full p-2 shadow focus:outline-none focus:ring-2 focus:ring-slate-400"
            onClick={onClose}
            title="Close"
            style={{ position: 'absolute', top: 16, right: 16 }}
          >
            <FaTimes size={22} />
          </button>
          <div className="flex flex-col items-center mb-4 mt-2">
            <FaDumbbell className="text-3xl text-blue-400 mb-2" />
            <h2 className="text-2xl font-bold text-white mb-1 text-center break-words">{muscleName}</h2>
          </div>
          {loading ? (
            <div className="text-gray-400 py-12 text-center text-lg">Loading...</div>
          ) : error ? (
            <div className="text-red-400 py-12 text-center text-lg">{error}</div>
          ) : (
            <>
              {/* Recovery Info */}
              {recovery && recovery.lastTrained ? (
                <RecoveryTimer
                  lastTrained={recovery.lastTrained}
                  muscleGroup={muscleName}
                  recoveryTime={recovery.recoveryTime}
                  compact={false}
                />
              ) : (
                <div className="text-gray-400 mb-4 text-center">No recovery data for this muscle yet.</div>
              )}
              {/* History */}
              <div className="mt-4">
                <h3 className="text-lg font-semibold mb-2 text-white text-center">Training History</h3>
                {history.length === 0 ? (
                  <div className="text-gray-400 text-center">No sessions found for this muscle.</div>
                ) : (
                  <ul className="divide-y divide-gray-700">
                    {history.map(session => (
                      <li key={session._id || session.id} className="py-3 px-2 flex flex-col gap-1">
                        <span className="text-white font-semibold flex items-center gap-2 text-base">
                          {session.workoutName}
                          <button
                            className="ml-1 text-blue-300 hover:text-blue-500 p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                            title="View Session Details"
                            onClick={() => handleViewSession(session)}
                          >
                            <FaEye />
                          </button>
                        </span>
                        {session.planId && session.planId.name && (
                          <span className="text-xs text-blue-400 font-semibold flex items-center gap-2">Plan: {session.planId.name}
                          </span>
                        )}
                        <span className="text-xs text-gray-400">{new Date(session.sessionDate).toLocaleDateString()} | Duration: {Math.floor(session.totalDuration/60)}m</span>
                        <span className="text-xs text-gray-400">Sets: {session.exercises?.reduce((sum, ex) => sum + (ex.sets?.length || 0), 0)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      </div>
      {planModal.open && planModal.plan && (
        <PlanDetailModal plan={planModal.plan} onClose={() => setPlanModal({ open: false, plan: null })} />
      )}
      {sessionModal.open && sessionModal.session && (
        <SessionDetailsModal session={sessionModal.session} onClose={() => setSessionModal({ open: false, session: null })} />
      )}
    </>
  );
};

export default MuscleDetailModal; 