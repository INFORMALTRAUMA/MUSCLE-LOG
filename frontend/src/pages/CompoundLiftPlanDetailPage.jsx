import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const CompoundLiftPlanDetailPage = () => {
  const { planId } = useParams();
  const { user } = useAuth();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPlan = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/workout-plans/${planId}`);
        setPlan(res.data);
      } catch (err) {
        setError('Failed to load plan');
      } finally {
        setLoading(false);
      }
    };
    fetchPlan();
  }, [planId, user]);

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!plan) return null;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4 text-blue-700">{plan.name} (Compound Lift Plan)</h1>
      {plan.exercises && plan.exercises.length > 0 ? (
        <div className="space-y-6">
          {plan.exercises.map((exercise, idx) => (
            <div key={exercise._id || idx} className="bg-gray-100 rounded-lg shadow p-4">
              <h2 className="text-lg font-semibold mb-2 text-blue-800">{exercise.name}</h2>
              <table className="w-full border text-sm">
                <thead>
                  <tr className="bg-blue-50">
                    <th className="p-2 border">Set</th>
                    <th className="p-2 border">Reps</th>
                    <th className="p-2 border">Weight (kg)</th>
                  </tr>
                </thead>
                <tbody>
                  {exercise.sets && exercise.sets.length > 0 ? (
                    exercise.sets.map((set, setIdx) => (
                      <tr key={setIdx}>
                        <td className="p-2 border text-center">{set.setNumber || setIdx + 1}</td>
                        <td className="p-2 border text-center">{set.reps || '-'}</td>
                        <td className="p-2 border text-center">{set.weight || '-'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan={3} className="text-center p-4">No sets</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-gray-500">No exercises in this plan.</div>
      )}
    </div>
  );
};

export default CompoundLiftPlanDetailPage; 