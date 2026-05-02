import React, { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const programTypes = [
  { value: 'linear', label: 'Linear Progression', description: 'Steady weight increases each week' },
  { value: 'wave', label: 'Wave Loading', description: 'Undulating intensity with wave patterns' },
  { value: '531', label: '5/3/1', description: "Jim Wendler's proven strength program" },
  { value: 'starting_strength', label: 'Starting Strength', description: 'Classic beginner linear progression' }
];

export default function TrainingPlanModal({ isOpen, onClose, compoundLift, onPlanCreated }) {
  const { user } = useAuth();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [programType, setProgramType] = useState('linear');
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [editDisabled, setEditDisabled] = useState(false);
  const [timelineOptions, setTimelineOptions] = useState([]);
  const [goalForm, setGoalForm] = useState({
    durationWeeks: compoundLift?.durationWeeks || '',
  });

  useEffect(() => {
    if (isOpen && compoundLift) {
      fetchPlan();
    }
    // eslint-disable-next-line
  }, [isOpen, compoundLift, user]);

  const fetchPlan = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('/training-plans?active=true');
      const found = response.data.data.find(p => p.compoundLiftId === compoundLift._id);
      if (found) {
        setPlan(found);
        setSelectedWeek(found.currentWeek || 1);
        setEditDisabled(true);
      } else {
        setPlan(null);
        setEditDisabled(false);
      }
    } catch (err) {
      setError('Failed to fetch plan.');
    } finally {
      setLoading(false);
    }
  };

  const createPlan = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post('/training-plans', {
        compoundLiftId: compoundLift._id,
        programType,
        durationWeeks: goalForm.durationWeeks
      });
      setPlan(response.data.data);
      setSelectedWeek(1);
      if (onPlanCreated) onPlanCreated(response.data.data);
      await fetchPlan();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create training plan');
    } finally {
      setLoading(false);
    }
  };

  const deactivatePlan = async () => {
    setLoading(true);
    setError(null);
    try {
      await axios.patch(`/training-plans/${plan._id}/deactivate`);
      setPlan(null);
      setSelectedWeek(1);
      setEditDisabled(false);
      await fetchPlan();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to deactivate plan');
    } finally {
      setLoading(false);
    }
  };

  const getWeekPlan = () => {
    if (!plan || !plan.weeks) return null;
    return plan.weeks.find(week => week.weekNumber === selectedWeek);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden relative border-4 border-blue-400">
        {/* Loading overlay */}
        {loading && (
          <div className="absolute inset-0 bg-white bg-opacity-70 flex items-center justify-center z-50">
            <div className="text-blue-700 font-bold text-lg animate-pulse">Loading...</div>
          </div>
        )}
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-8 rounded-t-3xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-extrabold">{compoundLift?.name} Training Plan</h2>
              <p className="text-blue-100 mt-2 text-lg">
                {compoundLift?.current1RM} → {compoundLift?.goal1RM} {compoundLift?.unit} <span className="text-blue-200">({compoundLift?.durationWeeks} weeks)</span>
              </p>
            </div>
            <button onClick={onClose} className="text-white hover:text-gray-200 text-4xl font-extrabold p-2 rounded-full bg-blue-700 hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-400" aria-label="Close">×</button>
          </div>
        </div>
        {/* Error Message */}
        {error && (
          <div className="my-6 flex items-center gap-3 p-4 bg-red-100 border-2 border-red-400 text-red-700 rounded-2xl shadow-xl mx-6 text-lg font-bold">
            <span>{error}</span>
          </div>
        )}
        <div className="p-8 overflow-y-auto max-h-[calc(90vh-120px)]">
          {plan ? (
            <>
              <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="text-lg font-bold">
                  <span className="font-extrabold">Current Week:</span> {plan.currentWeek} / {plan.durationWeeks}
                </div>
                <button onClick={deactivatePlan} className="bg-red-500 text-white px-6 py-3 rounded-xl text-lg font-bold shadow-xl hover:bg-red-600 transition active:scale-95" disabled={loading}>Deactivate Plan</button>
              </div>
              <div className="mb-6">
                <label className="block font-bold mb-3 text-lg">Select Week</label>
                <select value={selectedWeek} onChange={e => setSelectedWeek(Number(e.target.value))} className="border-2 rounded-xl px-4 py-3 text-lg">
                  {plan.weeks.map(week => (
                    <option key={week.weekNumber} value={week.weekNumber}>Week {week.weekNumber}</option>
                  ))}
                </select>
              </div>
              {/* Week Plan Details */}
              {getWeekPlan() && (
                <div className="bg-gray-100 rounded-2xl p-6">
                  <h3 className="font-extrabold mb-4 text-lg">Week {getWeekPlan().weekNumber} Plan</h3>
                  {getWeekPlan().exercises.map((ex, idx) => (
                    <div key={idx} className={`mb-3 p-4 rounded-xl ${ex.type === 'main' ? 'bg-blue-200' : 'bg-white'}`}>
                      <div className="font-bold text-lg">{ex.name} {ex.type === 'main' && <span className="text-xs bg-blue-300 px-2 py-1 rounded ml-2">Main</span>}</div>
                      <div className="text-base">{ex.sets} sets × {ex.reps} reps @ {ex.weight} {plan.unit}</div>
                      {ex.notes && <div className="text-xs text-gray-600 mt-1">{ex.notes}</div>}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="mb-6">
                <label className="block font-bold mb-3 text-lg">Program Type</label>
                <div className="flex flex-col sm:flex-row gap-4">
                  {programTypes.map(pt => (
                    <button
                      key={pt.value}
                      className={`border-2 rounded-xl px-6 py-4 text-lg font-bold shadow-xl transition active:scale-95 ${programType === pt.value ? 'bg-blue-200 border-blue-500' : 'bg-white'}`}
                      onClick={() => setProgramType(pt.value)}
                      disabled={editDisabled}
                    >
                      <div className="font-bold text-lg">{pt.label}</div>
                      <div className="text-base">{pt.description}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-6">
                <label className="block font-bold mb-3 text-lg">Timeline</label>
                <input
                  type="number"
                  name="durationWeeks"
                  value={goalForm.durationWeeks}
                  onChange={e => setGoalForm(f => ({ ...f, durationWeeks: e.target.value }))}
                  className="border-2 rounded-xl px-4 py-3 text-lg"
                  placeholder="Enter number of weeks"
                  min={4}
                  max={52}
                  disabled={editDisabled}
                  required
                />
              </div>
              <button onClick={createPlan} className="bg-blue-600 text-white px-8 py-4 rounded-2xl text-lg font-extrabold shadow-xl hover:bg-blue-700 transition active:scale-95" disabled={loading || editDisabled}>Create Training Plan</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
} 