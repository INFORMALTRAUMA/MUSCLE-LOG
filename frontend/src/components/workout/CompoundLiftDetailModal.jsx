import { useEffect, useState } from 'react';
import RecoveryTimer from './recoverytimer';
import { FaTimes, FaDumbbell, FaEye } from 'react-icons/fa';
import api from '../../api/axios';
import SessionDetailsModal from './SessionDetailsModal';
import WorkoutForm from './workoutform';

const CompoundLiftDetailModal = ({ lift, onClose }) => {
  if (!lift) return null;

  const [recovery, setRecovery] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sessionModal, setSessionModal] = useState({ open: false, session: null });
  const [showSessionForm, setShowSessionForm] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch all compound lift recovery data
        const recRes = await api.get('/compound-lifts/with-last-session-sets');
        const liftRec = recRes.data.find(lft => lft._id === lift._id || lft.name === lift.name);
        setRecovery(liftRec);
        // Fetch all workout history and filter for this lift
        const histRes = await api.get('/workout-history');
        const allHistory = histRes.data.workoutHistory || histRes.data;
        // Find sessions where this lift was performed (by id or name)
        setHistory(allHistory.filter(h => h.exercises && h.exercises.some(ex => (ex.compoundLiftId === lift._id) || (ex.name === lift.name))));
      } catch (err) {
        setError('Failed to load lift data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [lift]);

  const handleViewSession = (session) => {
    setSessionModal({ open: true, session });
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 px-2 sm:px-4">
        <div className="bg-[#1e293b] rounded-3xl w-full max-w-md p-8 shadow-2xl border-4 border-[#4a43f9] max-h-[90vh] overflow-y-auto relative">
          <button
            className="absolute top-4 right-4 text-gray-400 hover:text-white text-3xl p-2 rounded-full bg-gray-800 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            onClick={onClose}
            aria-label="Close"
          >
            <FaTimes size={28} />
          </button>
          <div className="flex flex-col items-center mb-6">
            <FaDumbbell className="text-3xl text-blue-400 mb-2" />
            <h2 className="text-2xl font-extrabold text-white mb-2">{lift.name}</h2>
          </div>
          {loading ? (
            <div className="text-gray-400 py-8 text-center">Loading...</div>
          ) : error ? (
            <div className="text-red-400 py-8 text-center">{error}</div>
          ) : (
            <>
              {/* Recovery Info */}
              {recovery && recovery.lastTrained ? (
                <RecoveryTimer
                  lastTrained={recovery.lastTrained}
                  muscleGroup={lift.name}
                  recoveryTime={recovery.recoveryTime}
                  compact={false}
                />
              ) : (
                <div className="text-gray-400 mb-4 text-center">No recovery data for this lift yet.</div>
              )}
              {/* History */}
              <div className="mt-6">
                <h3 className="text-xl font-extrabold mb-4 text-white">Training History</h3>
                {
                  history.filter(session =>
                    session.exercises &&
                    session.exercises.some(ex =>
                      ((ex.compoundLiftId === lift._id) || (ex.name === lift.name)) &&
                      (ex.sets && ex.sets.length > 0)
                    )
                  ).length === 0 ? (
                    <div className="text-gray-400 text-center text-lg">No sessions found for this lift.</div>
                  ) : (
                    <ul className="divide-y divide-gray-700">
                      {history.filter(session =>
                        session.exercises &&
                        session.exercises.some(ex =>
                          ((ex.compoundLiftId === lift._id) || (ex.name === lift.name)) &&
                          (ex.sets && ex.sets.length > 0)
                        )
                      ).map(session => (
                        <li key={session._id || session.id} className="py-4">
                          <div className="flex flex-col gap-1">
                            {session.exercises
                              .filter(ex => (ex.compoundLiftId === lift._id) || (ex.name === lift.name))
                              .map((ex, idx) => (
                                <div key={idx} className="mb-2">
                                  <span className="text-white font-bold flex items-center gap-3 text-lg">
                                    {ex.name}
                                    <button
                                      className="ml-2 text-blue-300 hover:text-blue-500 text-xl p-2 rounded-full bg-gray-800 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
                                      title="View Session Details"
                                      onClick={() => handleViewSession(session)}
                                    >
                                      <FaEye />
                                    </button>
                                  </span>
                                  <span className="text-sm text-gray-400">{new Date(session.sessionDate).toLocaleDateString()} | Duration: {Math.floor(session.totalDuration/60)}m</span>
                                  <span className="text-sm text-gray-400">Sets: {ex.sets?.length || 0}</span>
                                </div>
                              ))}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )
                }
              </div>
              {/* Add Session Form for this lift */}
              {/* <WorkoutForm liftName={lift.name} compoundLiftId={lift._id} onClose={onClose} onSessionSaved={() => { }} /> */}
            </>
          )}
        </div>
      </div>
      {sessionModal.open && sessionModal.session && (
        <SessionDetailsModal session={sessionModal.session} onClose={() => setSessionModal({ open: false, session: null })} />
      )}
    </>
  );
};

export default CompoundLiftDetailModal; 