import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import RecoveryTimer from '../components/workout/recoverytimer';
import CompoundLiftDetailModal from '../components/workout/CompoundLiftDetailModal';
import { FaClock, FaDumbbell, FaTimes, FaRedo, FaEllipsisV, FaCalendarAlt, FaChartLine, FaArrowLeft, FaHistory } from 'react-icons/fa';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import background2 from '../assets/BACKGROUND2.mp4';
import BackgroundVideo from '../components/BackgroundVideo';

const COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899', '#84cc16', '#6366f1',
];

// --- CompoundLiftHistoryModal (real) ---
const COMPOUND_LIFT_NAMES = [
  'Bench Press', 'Deadlift', 'Squat', 'Overhead Press', 'Barbell Row', 'Clean', 'Snatch', 'Push Press', 'Front Squat', 'Power Clean', 'Power Snatch', 'Clean and Jerk', 'Pendlay Row', 'Romanian Deadlift', 'Hip Thrust', 'Pull Up', 'Chin Up', 'Dip', 'Lunge', 'Split Squat', 'Push Up', 'Incline Bench Press', 'Decline Bench Press', 'Sumo Deadlift', 'Trap Bar Deadlift', 'Good Morning', 'Military Press', 'Zercher Squat', 'T-Bar Row', 'Floor Press', 'Rack Pull'
];

const CompoundLiftHistoryModal = ({ onClose }) => {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Prepare a normalized set for fast lookup
  const COMPOUND_LIFT_SET = new Set(COMPOUND_LIFT_NAMES.map(n => n.trim().toLowerCase()));

  useEffect(() => {
    fetchHistory();
    // eslint-disable-next-line
  }, [user]);

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/workout-history');
      // Filter for sessions with at least one compound lift exercise (case-insensitive, trimmed)
      const all = response.data.workoutHistory || response.data;
      const filtered = all.filter(session =>
        session.exercises && session.exercises.some(ex =>
          (ex.isCompoundLift === true) ||
          (typeof ex.name === 'string' && COMPOUND_LIFT_SET.has(ex.name.trim().toLowerCase()))
        )
      );
      setHistory(filtered);
    } catch (err) {
      setError('Failed to load lift history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => new Date(date).toLocaleDateString();
  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return h > 0 ? `${h}h ${m}m ${s}s` : `${m}m ${s}s`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm p-2 sm:p-4">
      <div className="relative w-full max-w-3xl bg-slate-900 rounded-xl shadow-lg border border-slate-700 overflow-y-auto max-h-[90vh] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg sm:text-2xl font-bold text-slate-100 flex items-center gap-2 sm:gap-3">
            <FaHistory className="text-blue-400" />
            Compound Lift History
          </h2>
          <button
            className="text-slate-400 hover:text-white text-lg sm:text-xl transition-colors"
            onClick={onClose}
            aria-label="Close lift history modal"
          >
            <FaTimes />
          </button>
        </div>
        {loading ? (
          <div className="text-slate-400 text-center py-12 text-lg">Loading lift history...</div>
        ) : error ? (
          <div className="text-red-400 text-center py-8 text-lg">{error}</div>
        ) : history.length === 0 ? (
          <div className="text-slate-400 text-center py-12 text-lg">No compound lift history found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm rounded-xl overflow-hidden">
              <thead className="text-slate-400 uppercase bg-slate-800/70">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Date</th>
                  <th className="px-4 py-3 text-left font-semibold">Lift</th>
                  <th className="px-4 py-3 text-left font-semibold">Sets</th>
                  <th className="px-4 py-3 text-left font-semibold">Reps</th>
                  <th className="px-4 py-3 text-left font-semibold">Weight</th>
                  <th className="px-4 py-3 text-left font-semibold">Duration</th>
                </tr>
              </thead>
              <tbody>
                {history.map((session, idx) => (
                  session.exercises.filter(ex =>
                    (ex.isCompoundLift === true) ||
                    (typeof ex.name === 'string' && COMPOUND_LIFT_SET.has(ex.name.trim().toLowerCase()))
                  ).map((ex, exIdx) => (
                    <tr key={session._id + '-' + exIdx} className="border-b border-slate-700">
                      <td className="px-4 py-3 text-slate-200">{formatDate(session.sessionDate)}</td>
                      <td className="px-4 py-3 text-blue-300 font-semibold">{ex.name}</td>
                      <td className="px-4 py-3 text-slate-100">{ex.sets ? ex.sets.length : '-'}</td>
                      <td className="px-4 py-3 text-slate-100">{ex.sets ? ex.sets.reduce((sum, s) => sum + (s.reps || 0), 0) : '-'}</td>
                      <td className="px-4 py-3 text-slate-100">{ex.sets && ex.sets.length > 0 ? `${Math.max(...ex.sets.map(s => s.weight || 0))} lbs` : '-'}</td>
                      <td className="px-4 py-3 text-slate-100">{formatTime(session.totalDuration)}</td>
                    </tr>
                  ))
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const CompoundLiftProgressPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showRecovery, setShowRecovery] = useState(false);
  const [showLiftHistory, setShowLiftHistory] = useState(false);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedLift, setSelectedLift] = useState(null);
  const [recoveryData, setRecoveryData] = useState([]);
  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const [recoveryError, setRecoveryError] = useState(null);
  const [timeRange, setTimeRange] = useState('Last 30 days');
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);
  const [showWidgetDropdown, setShowWidgetDropdown] = useState(false);

  const fetchSummary = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/compound-lifts/progress/summary');
      setSummary(data);
    } catch (err) {
      setError('Failed to load progress summary.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
    // eslint-disable-next-line
  }, [user]);

  const fetchRecoveryData = async () => {
    setRecoveryLoading(true);
    setRecoveryError(null);
    try {
      const { data } = await api.get('/compound-lifts/with-last-session-sets');
      setRecoveryData(data);
    } catch (err) {
      setRecoveryError('Failed to load recovery data.');
    } finally {
      setRecoveryLoading(false);
    }
  };

  const handleLiftClick = (lift) => {
    setSelectedLift(lift);
  };

  const handleShowRecovery = () => {
    setShowRecovery(true);
    fetchRecoveryData();
  };

  // Pie chart data
  const pieData = summary?.workoutsByLift?.map((entry, idx) => ({
    name: entry.liftName,
    value: entry.count,
    color: COLORS[idx % COLORS.length],
  })) || [];

  const totalWorkouts = pieData.reduce((sum, d) => sum + d.value, 0);

  // --- Lifts grid data ---
  const lifts = summary?.workoutsByLift || [];

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100 font-sans flex flex-col items-center justify-start pb-12 relative overflow-hidden">
      {/* Video Background */}
      <BackgroundVideo src={background2} />
      
      {/* Overlay for readability */}
      <div className="fixed top-0 left-0 w-full h-full bg-black/40 md:bg-black/30 z-10 pointer-events-none" />
      <style>{`
        .glass-card {
          background: rgba(30, 41, 59, 0.85);
          border: 1.5px solid rgba(148, 163, 184, 0.25);
          border-radius: 1.5rem;
          box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.25);
          backdrop-filter: blur(12px);
        }
        .glass-card-light {
          background: rgba(255,255,255,0.12);
          border: 1.5px solid rgba(148, 163, 184, 0.20);
          border-radius: 1.5rem;
          box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.20);
          backdrop-filter: blur(10px);
        }
        .accent-gradient {
          background: linear-gradient(90deg, #f59e0b 0%, #fbbf24 50%, #3b82f6 100%);
          color: #1e293b;
        }
        .accent-gradient-dark {
          background: linear-gradient(90deg, #1e293b 0%, #0f172a 100%);
          color: #fbbf24;
        }
        .modern-heading {
          font-size: 2.25rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          color: #fbbf24;
          text-shadow: 0 2px 8px rgba(0,0,0,0.18), 0 0 20px rgba(251, 191, 36, 0.3);
        }
        .modern-subheading {
          font-size: 1.125rem;
          font-weight: 500;
          color: #f1f5f9;
          opacity: 0.9;
          text-shadow: 0 1px 4px rgba(0,0,0,0.3);
        }
        .modern-section {
          margin-top: 2.5rem;
          margin-bottom: 2.5rem;
        }
        .modern-legend-dot {
          width: 0.75rem;
          height: 0.75rem;
          border-radius: 9999px;
          display: inline-block;
          margin-right: 0.5rem;
          border: 2px solid #fff;
        }
      `}</style>

      {/* Page Heading */}
      <div className="w-full max-w-3xl px-4 pt-10 pb-2 text-center">
        <h1 className="modern-heading mb-2">Compound Lift Progress</h1>
        <p className="modern-subheading">Track your progress for all compound lifts</p>
      </div>

      {/* Pie Chart Section - Modern Glass Card */}
      <div className="modern-section w-full max-w-xl px-2">
        <div className="glass-card p-6 fade-in-up">
          <div className="flex flex-col items-center w-full">
            {/* Total Workouts Label */}
            <div className="mb-4 text-center w-full">
              <div className="text-lg font-bold text-yellow-400" style={{textShadow: '0 1px 4px rgba(0,0,0,0.3)'}}>Total Workouts</div>
              <div className="text-2xl font-extrabold text-blue-400" style={{textShadow: '0 2px 8px rgba(0,0,0,0.3), 0 0 20px rgba(59, 130, 246, 0.2)'}}>{totalWorkouts}</div>
            </div>
            {/* Pie Chart */}
            <div className="flex justify-center items-center w-full">
              <div style={{ width: 240, height: 240 }}>
                {loading ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-gray-400 text-sm sm:text-base font-medium">Loading chart...</div>
                  </div>
                ) : error ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-red-400 text-sm sm:text-base font-medium">{error}</div>
                  </div>
                ) : pieData.length > 0 ? (
                  <PieChart width={240} height={240}>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={0}
                      outerRadius={120}
                      label={({ percent }) => `${(percent * 100).toFixed(1)}%`}
                      labelLine={false}
                      isAnimationActive={true}
                      stroke="#fff"
                      strokeWidth={2}
                      labelStyle={{ fontWeight: 'bold', fill: '#fff', textShadow: '0 0 8px rgba(0,0,0,0.8)' }}
                    >
                      {pieData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value, name) => [`${value} workouts`, name]}
                      contentStyle={{
                        background: 'rgba(30, 41, 59, 0.95)',
                        border: '1px solid rgba(148, 163, 184, 0.3)',
                        borderRadius: '12px',
                        color: '#f1f5f9',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
                      }}
                    />
                  </PieChart>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-gray-400 text-sm sm:text-base font-medium">No compound lift data found.</div>
                  </div>
                )}
              </div>
            </div>
            {/* Legend */}
            {pieData.length > 0 && (
              <div className="flex flex-wrap justify-center items-center gap-4 mt-4 w-full">
                {pieData.map((item, idx) => (
                  <div key={item.name || idx} className="flex items-center gap-2 text-sm">
                    <span style={{ backgroundColor: COLORS[idx % COLORS.length] }} className="modern-legend-dot"></span>
                    <span className="text-slate-100 font-medium" style={{textShadow: '0 1px 3px rgba(0,0,0,0.3)'}}>{item.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lifts Grid - Glassy, Responsive */}
      <div className="modern-section w-full max-w-3xl px-2">
        <div className="glass-card-light rounded-2xl fade-in-up p-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-yellow-400 mb-2 tracking-tight">Compound Lifts</h2>
            <p className="text-slate-200 text-base">Explore detailed progress for each compound lift</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 w-full">
            {lifts.length > 0 ? lifts.map((lift, idx) => (
              <button
                key={lift.liftName || idx}
                className="bg-slate-900 rounded-xl p-4 flex flex-col items-center shadow border border-slate-700 hover:bg-slate-800 transition-all min-h-[100px] group"
                onClick={() => handleLiftClick(lift)}
              >
                <FaDumbbell className="text-2xl text-blue-400 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-base font-semibold text-white mb-1 text-center leading-tight">{lift.liftName}</span>
                <span className="text-xs text-slate-400">{lift.count} workouts</span>
              </button>
            )) : (
              <div className="text-gray-400 text-center w-full py-6 sm:py-8 col-span-full text-sm sm:text-base">No compound lift data found.</div>
            )}
          </div>
        </div>
      </div>

      {/* Mature Button Group - Not Sticky */}
      <div className="w-full flex justify-center mt-8 mb-8">
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-2xl glass-card-light rounded-xl shadow-md p-2">
          <button
            onClick={handleShowRecovery}
            className="flex-1 flex items-center justify-center gap-2 font-medium text-base rounded-lg py-3 px-2 bg-gradient-to-r from-blue-700 to-blue-500 text-white border border-blue-800 shadow-md transition-all duration-200 hover:from-blue-800 hover:to-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
            style={{ minHeight: '48px' }}
          >
            <FaClock className="text-lg" />
            <span>Lift Recovery</span>
          </button>
          <button
            onClick={() => setShowLiftHistory(true)}
            className="flex-1 flex items-center justify-center gap-2 font-medium text-base rounded-lg py-3 px-2 bg-gradient-to-r from-slate-700 to-slate-800 text-slate-100 border border-slate-600 shadow-md transition-all duration-200 hover:from-slate-800 hover:to-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400"
            style={{ minHeight: '48px' }}
          >
            <FaHistory className="text-lg" />
            <span>Lift History</span>
          </button>
        </div>
      </div>

      {/* Recovery Modal */}
      {showRecovery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm p-2 sm:p-4">
          <div className="relative w-full max-w-md sm:max-w-2xl bg-slate-900 rounded-xl shadow-lg border border-slate-700 overflow-y-auto max-h-[90vh] p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg sm:text-2xl font-bold text-slate-100 flex items-center gap-2 sm:gap-3">
                <FaClock className="text-blue-400" />
                Compound Lift Recovery Status
              </h2>
              <button
                className="text-slate-400 hover:text-white text-lg sm:text-xl transition-colors"
                onClick={() => setShowRecovery(false)}
                aria-label="Close recovery modal"
              >
                <FaTimes />
              </button>
            </div>
            {recoveryLoading ? (
              <div className="text-slate-400 text-center py-8 sm:py-12 text-base sm:text-lg flex flex-col items-center">
                <div className="loader border-4 border-yellow-400 border-t-transparent rounded-full w-8 h-8 sm:w-10 sm:h-10 animate-spin mb-2" />
                Loading recovery data...
              </div>
            ) : recoveryError ? (
              <div className="text-red-400 text-center py-6 sm:py-8 flex flex-col items-center">
                <span className="mb-2 text-sm sm:text-base">{recoveryError}</span>
                <button
                  className="mt-2 px-3 sm:px-4 py-2 bg-yellow-400 text-black rounded font-bold flex items-center gap-2 hover:bg-yellow-300 transition-colors text-sm sm:text-base"
                  onClick={fetchRecoveryData}
                  aria-label="Retry loading recovery data"
                >
                  <FaRedo /> Retry
                </button>
              </div>
            ) : recoveryData.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm">
                  <thead className="text-slate-400 uppercase bg-slate-800/50">
                    <tr>
                      <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Lift</th>
                      <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Last Trained</th>
                      <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Recovery Time</th>
                      <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Status</th>
                      <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Last Sets</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recoveryData.map((lift, idx) => (
                      <tr key={lift._id || idx} className="border-b border-slate-700">
                        <td className="px-2 sm:px-4 py-2 sm:py-3 font-semibold text-slate-200">{lift.name}</td>
                        <td className="px-2 sm:px-4 py-2 sm:py-3 text-slate-300">{lift.lastTrained ? new Date(lift.lastTrained).toLocaleString() : 'Never'}</td>
                        <td className="px-2 sm:px-4 py-2 sm:py-3 text-slate-300">{lift.recoveryTime || 48} hrs</td>
                        <td className="px-2 sm:px-4 py-2 sm:py-3">
                          {lift.lastTrained ? (
                            (() => {
                              const now = new Date();
                              const lastTrained = new Date(lift.lastTrained);
                              const recoveryHours = lift.recoveryTime || 48;
                              const timeElapsed = (now - lastTrained) / (1000 * 60 * 60);
                              const isRecovered = timeElapsed >= recoveryHours;
                              return (
                                <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-semibold ${
                                  isRecovered 
                                    ? 'bg-green-900/50 text-green-300 border border-green-700' 
                                    : 'bg-yellow-900/50 text-yellow-300 border border-yellow-700'
                                }`}>
                                  {isRecovered ? 'Recovered' : 'Recovering'}
                                </span>
                              );
                            })()
                          ) : (
                            <span className="text-slate-400">N/A</span>
                          )}
                        </td>
                        <td className="px-2 sm:px-4 py-2 sm:py-3 text-slate-300">{lift.totalSetsDone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-gray-400 text-center w-full py-6 sm:py-8 text-sm sm:text-base">No recovery data found.</div>
            )}
          </div>
        </div>
      )}

      {/* Lift History Modal */}
      {showLiftHistory && (
        <CompoundLiftHistoryModal onClose={() => setShowLiftHistory(false)} />
      )}

      {/* Detail Modal */}
      {selectedLift && (
        <CompoundLiftDetailModal
          lift={{ name: selectedLift.liftName, _id: selectedLift.liftId || selectedLift._id }}
          onClose={() => setSelectedLift(null)}
        />
      )}
    </div>
  );
};

export default CompoundLiftProgressPage; 