import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import RecoveryTimer from '../components/workout/recoverytimer';
import WorkoutHistoryModal from '../components/workout/WorkoutHistoryModal';
import MuscleDetailModal from '../components/workout/MuscleDetailModal';
import AllCompoundLiftsModal from '../components/workout/AllCompoundLiftsModal';
import { FaHistory, FaClock, FaDumbbell, FaRunning, FaHandRock, FaHeartbeat, FaUserAlt, FaTimes, FaWeightHanging, FaInfoCircle, FaEllipsisV, FaCalendarAlt, FaChartLine } from 'react-icons/fa';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import background2 from '../assets/BACKGROUND2.mp4';
import Header from '../components/ui/header';
import ProgressChart from '../components/progress/progresschart';
import ProgressStats from '../components/progress/progressstats';
import BackgroundVideo from '../components/BackgroundVideo';

const MUSCLE_ICONS = {
  Chest: <FaDumbbell className="text-pink-400" />,
  Back: <FaRunning className="text-blue-400" />,
  Legs: <FaHandRock className="text-green-400" />,
  Arms: <FaUserAlt className="text-yellow-400" />,
  Shoulders: <FaHeartbeat className="text-purple-400" />,
};

const COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899', '#84cc16', '#6366f1',
];

const COMPOUND_LIFT_NAMES = [
  'Bench Press',
  'Deadlift',
  'Squat',
  'Overhead Press',
];

const ProgressPage = () => {
  const { user } = useAuth();
  const [showRecovery, setShowRecovery] = useState(false);
  const [showWorkoutHistory, setShowWorkoutHistory] = useState(false);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMuscle, setSelectedMuscle] = useState(null);
  const [recoveryData, setRecoveryData] = useState([]);
  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const navigate = useNavigate();
  const [activeMuscle, setActiveMuscle] = useState(null);
  const [showSummary, setShowSummary] = useState(false);
  const [showCompoundLiftModal, setShowCompoundLiftModal] = useState(false);
  const [timeRange, setTimeRange] = useState('Last 30 days');
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);
  const [showWidgetDropdown, setShowWidgetDropdown] = useState(false);

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await api.get('/progress/summary');
        setSummary(data);
      } catch (err) {
        setError('Failed to load progress summary.');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [user]);

  const fetchRecoveryData = async () => {
    setRecoveryLoading(true);
    try {
      const { data } = await api.get('/muscles/with-last-session-sets');
      setRecoveryData(data);
    } catch (err) {
      console.error('Failed to load recovery data:', err);
    } finally {
      setRecoveryLoading(false);
    }
  };

  const handleMuscleClick = (muscle) => {
    setSelectedMuscle(muscle);
  };

  const handleShowRecovery = () => {
    setShowRecovery(true);
    fetchRecoveryData();
  };

  // Calculate the displayed total as the sum of visible muscle group counts
  const displayedTotal = summary && summary.workoutsByMuscle
    ? summary.workoutsByMuscle.reduce((sum, item) => sum + item.count, 0)
    : 0;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100 font-sans flex flex-col items-center justify-start pb-12 relative overflow-hidden">
      {/* Video Background */}
      <BackgroundVideo src={background2} />
      
      {/* Overlay for readability */}
      <div className="fixed top-0 left-0 w-full h-full bg-black/40 md:bg-black/30 z-10 pointer-events-none" />
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); } 
          to { opacity: 1; transform: translateY(0); } 
        }
        .fade-in-up { animation: fadeInUp 0.6s ease-out; }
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
        .modern-input {
          background: rgba(30,41,59,0.7);
          border: 1.5px solid rgba(148,163,184,0.2);
          border-radius: 0.75rem;
          color: #f1f5f9;
          padding: 0.75rem 1rem;
          font-size: 1rem;
          outline: none;
          transition: border 0.2s, box-shadow 0.2s;
        }
        .modern-input:focus {
          border-color: #fbbf24;
          box-shadow: 0 0 0 2px #fbbf24;
        }
        .modern-dropdown {
          background: rgba(30,41,59,0.7);
          border: 1.5px solid rgba(148,163,184,0.2);
          border-radius: 0.75rem;
          color: #f1f5f9;
          padding: 0.5rem 1rem;
          font-size: 1rem;
          outline: none;
        }
        .modern-dropdown:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 2px #3b82f6;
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
        .modern-divider {
          border-top: 1.5px solid rgba(148,163,184,0.12);
          margin: 2rem 0;
        }
        .modern-legend-dot {
          width: 0.75rem;
          height: 0.75rem;
          border-radius: 9999px;
          display: inline-block;
          margin-right: 0.5rem;
          border: 2px solid #fff;
        }
        /* --- Custom Desktop Styles for Training Categories --- */
        .training-categories-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 32px;
          justify-items: center;
          align-items: stretch;
          margin-bottom: 32px;
        }
        .training-category-btn {
          background: linear-gradient(135deg, #1e293b 60%, #0f172a 100%);
          color: #fff;
          border: 1.5px solid #334155;
          border-radius: 18px;
          padding: 32px 0 24px 0;
          min-width: 170px;
          min-height: 120px;
          font-size: 1.15rem;
          font-weight: 700;
          box-shadow: 0 4px 20px rgba(0,0,0,0.25);
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }
        .training-category-btn:hover, .training-category-btn:focus {
          background: linear-gradient(135deg, #3b82f6 60%, #1e40af 100%);
          color: #FFD600;
          transform: translateY(-3px) scale(1.04);
          border-color: #3b82f6;
          box-shadow: 0 8px 30px rgba(59, 130, 246, 0.3);
        }
        .training-category-btn .icon {
          font-size: 2.2rem;
          margin-bottom: 6px;
        }
        .training-category-btn .workout-count {
          font-size: 0.95rem;
          color: #b3b9c9;
          font-weight: 500;
        }
        .desktop-bottom-actions {
          display: flex;
          gap: 32px;
          justify-content: center;
          margin-top: 36px;
        }
        .desktop-bottom-btn {
          background: linear-gradient(90deg, #3b82f6 0%, #1e40af 100%);
          color: #fff;
          border: none;
          border-radius: 12px;
          padding: 18px 48px;
          font-size: 1.15rem;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 4px 20px rgba(59, 130, 246, 0.25);
          display: flex;
          align-items: center;
          gap: 12px;
          transition: all 0.3s ease;
        }
        .desktop-bottom-btn:hover, .desktop-bottom-btn:focus {
          background: linear-gradient(90deg, #fbbf24 0%, #f59e0b 100%);
          color: #1e293b;
          transform: translateY(-2px) scale(1.03);
          box-shadow: 0 8px 30px rgba(251, 191, 36, 0.3);
        }
        @media (max-width: 900px) {
          .training-categories-grid {
            grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
            gap: 18px;
          }
          .training-category-btn {
            min-width: 120px;
            min-height: 90px;
            padding: 18px 0 12px 0;
            font-size: 1rem;
          }
        }
      `}</style>

      {/* Page Heading */}
      <div className="w-full max-w-3xl px-4 pt-10 pb-2 text-center">
        <h1 className="modern-heading mb-2">Progress Overview</h1>
        <p className="modern-subheading">Track your training distribution and muscle progress in style</p>
      </div>

      {/* Pie Chart Section - Modern Glass Card */}
      <div className="modern-section w-full max-w-xl px-2">
        <div className="glass-card p-6 fade-in-up">
          <div className="flex flex-col items-center w-full">
            {/* Total Workouts Label */}
            <div className="mb-4 text-center w-full">
              <div className="text-lg font-bold text-yellow-400" style={{textShadow: '0 1px 4px rgba(0,0,0,0.3)'}}>Total Workouts</div>
              <div className="text-2xl font-extrabold text-blue-400" style={{textShadow: '0 2px 8px rgba(0,0,0,0.3), 0 0 20px rgba(59, 130, 246, 0.2)'}}>{displayedTotal}</div>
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
                ) : summary && summary.workoutsByMuscle.length > 0 ? (
                  <PieChart width={240} height={240}>
                    <Pie
                      data={summary.workoutsByMuscle}
                      dataKey="count"
                      nameKey="muscleGroup"
                      cx="50%"
                      cy="50%"
                      innerRadius={0}
                      outerRadius={120}
                      labelLine={false}
                      isAnimationActive={true}
                      stroke="#fff"
                      strokeWidth={2}
                      labelStyle={{ fontWeight: 'bold', fill: '#fff', textShadow: '0 0 8px rgba(0,0,0,0.8)' }}
                    >
                      {summary.workoutsByMuscle.map((entry, idx) => (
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
                    <div className="text-gray-400 text-sm sm:text-base font-medium">No workout data available</div>
                  </div>
                )}
              </div>
            </div>
            {/* Legend */}
            {summary && summary.workoutsByMuscle.length > 0 && (
              <div className="flex flex-wrap justify-center items-center gap-4 mt-4 w-full">
                {summary.workoutsByMuscle.map((item, idx) => (
                  <div key={item.muscleGroup || idx} className="flex items-center gap-2 text-sm">
                    <span style={{ backgroundColor: COLORS[idx % COLORS.length] }} className="modern-legend-dot"></span>
                    <span className="text-slate-100 font-medium" style={{textShadow: '0 1px 3px rgba(0,0,0,0.3)'}}>{item.muscleGroup}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Muscle Group Navigation - Glass Card */}
      <div className="modern-section w-full max-w-3xl px-2">
        <div className="glass-card-light rounded-2xl fade-in-up p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-yellow-400 mb-2 tracking-tight" style={{textShadow: '0 2px 8px rgba(0,0,0,0.3), 0 0 20px rgba(251, 191, 36, 0.2)'}}>Training Categories</h2>
            <p className="text-slate-200 text-lg" style={{textShadow: '0 1px 4px rgba(0,0,0,0.3)'}}>Explore detailed progress for each muscle group</p>
          </div>
          <div className="training-categories-grid">
            {summary && summary.workoutsByMuscle.map((muscle, idx) => (
              <button
                key={muscle.muscleGroup || idx}
                className="training-category-btn"
                onClick={() => setSelectedMuscle(muscle.muscleGroup)}
              >
                <FaDumbbell className="icon" />
                <span className="font-bold text-center leading-tight">{muscle.muscleGroup.toUpperCase()}</span>
                <span className="workout-count">{muscle.count} workouts</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mature Button Group - Not Sticky */}
      <div className="w-full flex justify-center mt-8 mb-8">
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-2xl glass-card-light rounded-xl shadow-md p-2">
          <button
            onClick={handleShowRecovery}
            className="flex-1 flex items-center justify-center gap-2 font-medium text-base rounded-lg py-3 px-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white border border-blue-400 shadow-lg transition-all duration-300 hover:from-blue-500 hover:to-blue-400 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2 focus:ring-offset-slate-800"
            style={{ minHeight: '48px' }}
          >
            <FaClock className="text-lg" />
            <span>Muscle Recovery</span>
          </button>
          <button
            onClick={() => setShowWorkoutHistory(true)}
            className="flex-1 flex items-center justify-center gap-2 font-medium text-base rounded-lg py-3 px-2 bg-gradient-to-r from-slate-600 to-slate-700 text-slate-100 border border-slate-500 shadow-lg transition-all duration-300 hover:from-slate-500 hover:to-slate-600 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:ring-offset-slate-800"
            style={{ minHeight: '48px' }}
          >
            <FaHistory className="text-lg" />
            <span>Workout History</span>
          </button>
        </div>
      </div>

      {/* Summary Section - Glass Card */}
      {showSummary && summary && (
        <div className="modern-section w-full max-w-xl px-2">
          <div className="glass-card p-5 fade-in-up text-center">
            <h3 className="text-lg font-semibold mb-2 text-blue-400">Summary</h3>
            <p className="mb-2 text-slate-200 text-base">Total Workouts: <span className="font-bold text-yellow-400">{summary.totalWorkouts}</span></p>
            <ul className="flex flex-wrap justify-center gap-3">
              {summary.workoutsByMuscle.map((item, idx) => (
                <li key={item.muscleGroup || idx} className="bg-slate-800/70 rounded-lg px-3 py-1 text-slate-100 text-sm border border-slate-700">
                  <span className="font-medium text-yellow-300">{item.muscleGroup}:</span> {item.count} workouts
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Muscle Recovery Modal */}
      {showRecovery && (
        <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60">
          <div className="modal-content w-full max-w-lg sm:max-w-6xl max-h-[90vh] overflow-y-auto glass-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-yellow-400 flex items-center gap-3">
                  <FaClock className="text-blue-400" />
                  Muscle Recovery Status
                </h2>
                <button
                  className="text-slate-400 hover:text-white text-2xl transition-colors"
                  onClick={() => setShowRecovery(false)}
                >
                  <FaTimes />
                </button>
              </div>
              {recoveryLoading ? (
                <div className="text-slate-400 text-center py-12 text-lg">Loading recovery data...</div>
              ) : recoveryData.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-base rounded-xl overflow-hidden">
                    <thead className="text-slate-400 uppercase bg-slate-800/70">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold">Muscle Group</th>
                        <th className="px-4 py-3 text-left font-semibold">Last Trained</th>
                        <th className="px-4 py-3 text-left font-semibold">Recovery Time</th>
                        <th className="px-4 py-3 text-left font-semibold">Status</th>
                        <th className="px-4 py-3 text-left font-semibold">Last Sets</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recoveryData.map((muscle, index) => (
                        <tr key={muscle.name || index} className={`border-b border-slate-700 ${index % 2 === 0 ? 'bg-slate-800/40' : 'bg-slate-800/20'}`}>
                          <td className="px-4 py-3 font-medium text-slate-200">
                            {muscle.name}
                          </td>
                          <td className="px-4 py-3 text-slate-300">
                            {muscle.lastTrained ? (
                              new Date(muscle.lastTrained).toLocaleDateString()
                            ) : (
                              <span className="text-slate-500">Never</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {muscle.lastTrained ? (
                              <RecoveryTimer
                                lastTrained={muscle.lastTrained}
                                muscleGroup={muscle.name}
                                recoveryTime={muscle.recoveryTime}
                                compact={true}
                              />
                            ) : (
                              <span className="text-green-400 font-semibold">Ready</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {muscle.lastTrained ? (
                              (() => {
                                const now = new Date();
                                const lastTrained = new Date(muscle.lastTrained);
                                const recoveryHours = muscle.recoveryTime || 48;
                                const timeElapsed = (now - lastTrained) / (1000 * 60 * 60);
                                const isRecovered = timeElapsed >= recoveryHours;
                                return (
                                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                    isRecovered 
                                      ? 'bg-green-900/50 text-green-300 border border-green-700' 
                                      : 'bg-yellow-900/50 text-yellow-300 border border-yellow-700'
                                  }`}>
                                    {isRecovered ? 'Ready' : 'Recovering'}
                                  </span>
                                );
                              })()
                            ) : (
                              <span className="px-3 py-1 rounded-full text-sm font-semibold bg-green-900/50 text-green-300 border border-green-700">
                                Ready
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-slate-300">
                            {muscle.totalSetsDone || 0} sets
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-slate-400 text-center py-12 text-lg">No muscle recovery data available.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Other Modals */}
      {showWorkoutHistory && (
        <WorkoutHistoryModal onClose={() => setShowWorkoutHistory(false)} />
      )}
      {selectedMuscle && (
        <MuscleDetailModal muscleName={selectedMuscle} onClose={() => setSelectedMuscle(null)} />
      )}
      {showCompoundLiftModal && (
        <AllCompoundLiftsModal onClose={() => setShowCompoundLiftModal(false)} />
      )}
    </div>
  );
};

export default ProgressPage;