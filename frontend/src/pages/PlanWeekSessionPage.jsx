import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { useAuth } from '../context/AuthContext';

const PlanWeekSessionPage = () => {
  const { planId, weekNumber } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [plan, setPlan] = useState(null);
  const [main, setMain] = useState(null);
  const [actuals, setActuals] = useState([]); // [{weight, reps, done}]
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchPlan();
    // eslint-disable-next-line
  }, [planId, weekNumber, user]);

  const fetchPlan = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/training-plans/${planId}`);
      setPlan(res.data.data);
      const week = res.data.data.weeks[Number(weekNumber) - 1];
      const mainEx = week.exercises.find(e => e.type === 'main');
      setMain(mainEx);
      // Load progress for this week
      const progressRes = await axios.get(`/plan-progress/${planId}`);
      const weekProgress = (progressRes.data.data || []).filter(p => p.weekNumber === Number(weekNumber));
      const arr = Array.from({ length: mainEx.sets }).map((_, idx) => {
        const found = weekProgress.find(p => p.setIndex === idx);
        return found
          ? { weight: found.actualWeight, reps: found.actualReps, done: found.done }
          : { weight: '', reps: '', done: false };
      });
      setActuals(arr);
    } catch (err) {
      setMessage('Failed to load plan or progress');
    } finally {
      setLoading(false);
    }
  };

  const handleActualChange = (setIdx, field, value) => {
    setActuals(prev => {
      const arr = [...prev];
      arr[setIdx] = { ...arr[setIdx], [field]: value };
      return arr;
    });
  };

  const handleCheckSet = async (setIdx) => {
    setActuals(prev => {
      const arr = [...prev];
      const done = Number(arr[setIdx].weight) === Number(main.weight) && Number(arr[setIdx].reps) === Number(main.reps);
      arr[setIdx] = { ...arr[setIdx], done };
      return arr;
    });
    // Save to backend
    try {
      const actual = actuals[setIdx] || {};
      await axios.post('/plan-progress', {
        planId,
        weekNumber: Number(weekNumber),
        setIndex: setIdx,
        actualWeight: actual.weight,
        actualReps: actual.reps,
        done: Number(actual.weight) === Number(main.weight) && Number(actual.reps) === Number(main.reps)
      });
    } catch (err) {}
  };

  const allDone = actuals.every(a => a.done);

  // After session: adjust plan if under/over-performed
  const handleSessionEnd = async () => {
    setSaving(true);
    setMessage('');
    try {
      // Calculate average actual weight/reps
      const avgActualWeight = actuals.reduce((sum, a) => sum + Number(a.weight || 0), 0) / actuals.length;
      const avgActualReps = actuals.reduce((sum, a) => sum + Number(a.reps || 0), 0) / actuals.length;
      let adjustment = 0;
      if (avgActualWeight > main.weight) adjustment = 2.5; // Over-perform: increase next week by 2.5kg
      else if (avgActualWeight < main.weight) adjustment = -2.5; // Under-perform: decrease by 2.5kg
      // Update future weeks
      if (adjustment !== 0 && plan) {
        const updatedPlan = { ...plan };
        for (let w = Number(weekNumber); w < updatedPlan.weeks.length; w++) {
          const mainEx = updatedPlan.weeks[w].exercises.find(e => e.type === 'main');
          if (mainEx) {
            mainEx.weight = Math.max(0, Math.round((mainEx.weight + adjustment) * 10) / 10);
          }
        }
        await axios.put(`/training-plans/${planId}`, { weeks: updatedPlan.weeks });
        setMessage('Plan updated for future weeks based on your performance!');
      } else {
        setMessage('Session complete! No plan adjustment needed.');
      }
      setSessionDone(true);
    } catch (err) {
      setMessage('Failed to update plan.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!main) return <div className="p-8 text-center text-red-600">No main exercise for this week.</div>;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <button className="mb-4 text-blue-600 hover:underline" onClick={() => navigate(-1)}>&larr; Back to Plan</button>
      <h1 className="text-2xl font-bold mb-2 text-blue-700">{plan.liftName} - Week {weekNumber}</h1>
      <div className="mb-4 text-gray-600">Goal: {main.weight} {plan.unit} × {main.reps} reps</div>
      <table className="w-full border text-sm mb-6">
        <thead>
          <tr className="bg-blue-50">
            <th className="p-2 border">Set</th>
            <th className="p-2 border">Goal</th>
            <th className="p-2 border">Actual</th>
            <th className="p-2 border">Status</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: main.sets }).map((_, idx) => {
            const actual = actuals[idx] || {};
            const done = actual.done;
            return (
              <tr key={idx} className={done ? 'bg-green-50' : ''}>
                <td className="p-2 border text-center">{idx + 1}</td>
                <td className="p-2 border text-center font-semibold">{main.weight} {plan.unit} × {main.reps}</td>
                <td className="p-2 border text-center">
                  <input
                    type="number"
                    className="w-20 border rounded px-2 py-1 mr-2"
                    value={actual.weight || ''}
                    onChange={e => handleActualChange(idx, 'weight', e.target.value)}
                    placeholder="Weight"
                    disabled={done || sessionDone}
                  />
                  ×
                  <input
                    type="number"
                    className="w-14 border rounded px-2 py-1 ml-2"
                    value={actual.reps || ''}
                    onChange={e => handleActualChange(idx, 'reps', e.target.value)}
                    placeholder="Reps"
                    disabled={done || sessionDone}
                  />
                  <button
                    className={`ml-3 px-3 py-1 rounded ${done ? 'bg-green-500 text-white' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                    onClick={() => handleCheckSet(idx)}
                    disabled={done || sessionDone}
                  >
                    {done ? 'Done' : 'Check'}
                  </button>
                </td>
                <td className="p-2 border text-center">
                  {done ? <span className="text-green-600 font-bold">✔</span> : <span className="text-gray-400">—</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {allDone && !sessionDone && (
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded font-semibold"
          onClick={handleSessionEnd}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Finish Session & Update Plan'}
        </button>
      )}
      {message && <div className="mt-4 text-blue-700 font-semibold">{message}</div>}
    </div>
  );
};

export default PlanWeekSessionPage; 