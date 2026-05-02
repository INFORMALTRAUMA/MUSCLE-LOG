import React, { useState } from 'react';
import api from '../../api/axios';
import { calculateTimelineOptions } from '../../utils/timeline';

export default function GoalModal({ lift, onClose, onPlanUpdate }) {
  const [form, setForm] = useState({
    current1RM: lift.current1RM || '',
    goal1RM: lift.goal1RM || '',
    durationWeeks: lift.durationWeeks || '',
    experienceLevel: lift.experienceLevel || 'Beginner',
    unit: lift.unit || 'lbs'
  });
  const [timelineOptions, setTimelineOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (["current1RM", "goal1RM", "experienceLevel"].includes(name)) {
      setTimelineOptions(calculateTimelineOptions(
        Number(name === 'current1RM' ? value : form.current1RM),
        Number(name === 'goal1RM' ? value : form.goal1RM),
        name === 'experienceLevel' ? value : form.experienceLevel
      ));
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/compound-lifts/plan', {
        name: lift.name,
        ...form
      });
      onPlanUpdate(res.data);
      onClose();
    } catch (err) {
      setError('Failed to save plan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 px-2 sm:px-4">
      <div className="relative bg-[#1e293b] rounded-2xl w-full max-w-md p-4 sm:p-8 shadow-xl border border-[#4a43f9] max-h-[90vh] overflow-y-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
        <button
          onClick={onClose}
          className="sticky top-4 right-4 float-right z-10 bg-slate-800/70 hover:bg-slate-700 text-slate-300 hover:text-red-400 rounded-full p-2 shadow focus:outline-none focus:ring-2 focus:ring-slate-400"
          title="Close"
          style={{ position: 'absolute', top: 16, right: 16 }}
        >
          ×
        </button>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-8">
          <input name="current1RM" value={form.current1RM} onChange={handleChange} placeholder="Current 1RM" className="rounded-lg px-4 py-3 bg-[#232946] text-white border border-gray-700 focus:ring-2 focus:ring-blue-400 text-lg" />
          <input name="goal1RM" value={form.goal1RM} onChange={handleChange} placeholder="Goal 1RM" className="rounded-lg px-4 py-3 bg-[#232946] text-white border border-gray-700 focus:ring-2 focus:ring-blue-400 text-lg" />
          <select name="experienceLevel" value={form.experienceLevel} onChange={handleChange} className="rounded-lg px-4 py-3 bg-[#232946] text-white border border-gray-700 focus:ring-2 focus:ring-blue-400 text-lg">
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
          <select name="unit" value={form.unit} onChange={handleChange} className="rounded-lg px-4 py-3 bg-[#232946] text-white border border-gray-700 focus:ring-2 focus:ring-blue-400 text-lg">
            <option value="lbs">Lbs</option>
            <option value="kg">Kg</option>
          </select>
          <select name="durationWeeks" value={form.durationWeeks} onChange={handleChange} className="rounded-lg px-4 py-3 bg-[#232946] text-white border border-gray-700 focus:ring-2 focus:ring-blue-400 text-lg">
            <option value="">Select timeline</option>
            {timelineOptions.map(opt => (
              <option key={opt.weeks} value={opt.weeks}>{opt.label} - {opt.description}</option>
            ))}
          </select>
          <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg text-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
            {loading ? 'Saving...' : 'Save Plan'}
          </button>
          {error && <div className="text-red-400 text-center text-base mt-2">{error}</div>}
        </form>
      </div>
    </div>
  );
} 