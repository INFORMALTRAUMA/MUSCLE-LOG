import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { useAuth } from '../context/AuthContext';

const PlanDetailPage = () => {
  const { planId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [plan, setPlan] = useState(null);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [actuals, setActuals] = useState({}); // { weekNumber: [{weight, reps, done}] }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPlan();
    fetchProgress();
    // eslint-disable-next-line
  }, [planId, user]);

  const fetchPlan = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`/training-plans/${planId}`);
      setPlan(res.data.data);
      setSelectedWeek(null);
    } catch (err) {
      setError('Failed to load plan');
    } finally {
      setLoading(false);
    }
  };

  const fetchProgress = async () => {
    try {
      const res = await axios.get(`/plan-progress/${planId}`);
      // Convert to { weekNumber: [ {weight, reps, done} ] }
      const progressMap = {};
      res.data.data.forEach(p => {
        if (!progressMap[p.weekNumber]) progressMap[p.weekNumber] = [];
        progressMap[p.weekNumber][p.setIndex] = {
          weight: p.actualWeight,
          reps: p.actualReps,
          done: p.done
        };
      });
      setActuals(progressMap);
    } catch (err) {
      // ignore for now
    }
  };

  const handleWeekNavigate = (weekNumber) => {
    navigate(`/plan/${planId}/week/${weekNumber}`);
  };

  const handleActualChange = (weekNumber, setIdx, field, value) => {
    setActuals(prev => {
      const weekActuals = prev[weekNumber] ? [...prev[weekNumber]] : [];
      weekActuals[setIdx] = {
        ...weekActuals[setIdx],
        [field]: value,
      };
      return { ...prev, [weekNumber]: weekActuals };
    });
  };

  const handleCheckSet = async (weekNumber, setIdx, goalWeight, goalReps) => {
    setActuals(prev => {
      const weekActuals = prev[weekNumber] ? [...prev[weekNumber]] : [];
      const actual = weekActuals[setIdx] || {};
      const done = Number(actual.weight) === Number(goalWeight) && Number(actual.reps) === Number(goalReps);
      weekActuals[setIdx] = { ...actual, done };
      return { ...prev, [weekNumber]: weekActuals };
    });
    // Save to backend
    try {
      const actual = actuals[weekNumber]?.[setIdx] || {};
      await axios.post('/plan-progress', {
        planId,
        weekNumber,
        setIndex: setIdx,
        actualWeight: actual.weight,
        actualReps: actual.reps,
        done: Number(actual.weight) === Number(goalWeight) && Number(actual.reps) === Number(goalReps)
      });
    } catch (err) {
      // Optionally show error
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!plan) return null;

  // Find main exercise for each week
  const getMainExercise = (week) => week.exercises.find(e => e.type === 'main');

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4 text-blue-700">{plan.liftName} Training Plan</h1>
      <div className="mb-6 flex flex-wrap gap-2">
        {plan.weeks.map(week => (
          <button
            key={week.weekNumber}
            onClick={() => handleWeekNavigate(week.weekNumber)}
            className={`px-4 py-2 rounded-lg font-medium border transition-colors bg-gray-100 text-gray-700 border-gray-300 hover:bg-blue-50`}
          >
            Week {week.weekNumber}
            {week.isDeload && <span className="ml-1 text-blue-500">(Deload)</span>}
          </button>
        ))}
      </div>

      {selectedWeek && (
        <div className="bg-white rounded-lg shadow p-6 mt-4">
          <h2 className="text-xl font-semibold mb-4 text-blue-800">Week {selectedWeek} - {getMainExercise(plan.weeks[selectedWeek-1])?.name}</h2>
          <table className="w-full border text-sm">
            <thead>
              <tr className="bg-blue-50">
                <th className="p-2 border">Set</th>
                <th className="p-2 border">Goal</th>
                <th className="p-2 border">Actual</th>
                <th className="p-2 border">Status</th>
              </tr>
            </thead>
            <tbody>
              {(() => {
                const main = getMainExercise(plan.weeks[selectedWeek-1]);
                if (!main) return <tr><td colSpan={4} className="text-center p-4">No main exercise</td></tr>;
                return Array.from({ length: main.sets }).map((_, idx) => {
                  const weekActuals = actuals[selectedWeek] || [];
                  const actual = weekActuals[idx] || {};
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
                          onChange={e => handleActualChange(selectedWeek, idx, 'weight', e.target.value)}
                          placeholder="Weight"
                          disabled={done}
                        />
                        ×
                        <input
                          type="number"
                          className="w-14 border rounded px-2 py-1 ml-2"
                          value={actual.reps || ''}
                          onChange={e => handleActualChange(selectedWeek, idx, 'reps', e.target.value)}
                          placeholder="Reps"
                          disabled={done}
                        />
                        <button
                          className={`ml-3 px-3 py-1 rounded ${done ? 'bg-green-500 text-white' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                          onClick={() => handleCheckSet(selectedWeek, idx, main.weight, main.reps)}
                          disabled={done}
                        >
                          {done ? 'Done' : 'Check'}
                        </button>
                      </td>
                      <td className="p-2 border text-center">
                        {done ? <span className="text-green-600 font-bold">✔</span> : <span className="text-gray-400">—</span>}
                      </td>
                    </tr>
                  );
                });
              })()}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PlanDetailPage; 