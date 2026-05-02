import { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import api from '../../api/axios';

const WorkoutForm = ({ liftName, compoundLiftId, onClose, onSessionSaved }) => {
  const [sets, setSets] = useState([{ setNumber: 1, reps: '', weight: '' }]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleSetChange = (idx, field, value) => {
    setSets(prev => prev.map((set, i) => i === idx ? { ...set, [field]: value } : set));
  };

  const addSet = () => {
    setSets(prev => [...prev, { setNumber: prev.length + 1, reps: '', weight: '' }]);
  };

  const removeSet = (idx) => {
    setSets(prev => prev.filter((_, i) => i !== idx).map((set, i) => ({ ...set, setNumber: i + 1 })));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const exercises = [{
        name: liftName,
        ...(compoundLiftId ? { compoundLiftId } : {}),
        sets: sets.map(set => ({
          setNumber: set.setNumber,
          reps: Number(set.reps),
          weight: Number(set.weight)
        }))
      }];
      await api.post('/workouts', {
        name: liftName + ' Session',
        muscleGroup: liftName,
        exercises
      });
      if (onSessionSaved) onSessionSaved();
    } catch (err) {
      setError('Failed to save session');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 bg-slate-800 p-4 sm:p-6 rounded-2xl shadow-2xl border-2 border-slate-700">
      <h3 className="text-2xl font-extrabold text-white mb-4">New Session for {liftName}</h3>
      {sets.map((set, idx) => (
        <div key={idx} className="flex flex-col sm:flex-row gap-3 items-center mb-3">
          <span className="text-gray-300 text-lg font-semibold">Set {set.setNumber}:</span>
          <input
            type="number"
            min="1"
            value={set.reps}
            onChange={e => handleSetChange(idx, 'reps', e.target.value)}
            placeholder="Reps"
            className="w-20 px-4 py-3 rounded-lg border-2 border-gray-600 bg-slate-900 text-white text-lg"
            required
          />
          <input
            type="number"
            min="0"
            value={set.weight}
            onChange={e => handleSetChange(idx, 'weight', e.target.value)}
            placeholder="Weight"
            className="w-28 px-4 py-3 rounded-lg border-2 border-gray-600 bg-slate-900 text-white text-lg"
            required
          />
          {sets.length > 1 && (
            <button type="button" className="text-red-400 ml-2 text-2xl p-2 rounded-full hover:bg-red-900/20 transition" onClick={() => removeSet(idx)}>&times;</button>
          )}
        </div>
      ))}
      <button type="button" className="bg-blue-500 text-white px-6 py-3 rounded-xl mr-2 text-lg font-bold shadow-xl hover:bg-blue-600 transition active:scale-95" onClick={addSet}>Add Set</button>
      <div className="flex flex-col sm:flex-row gap-4 mt-6">
        <button type="submit" className="bg-yellow-400 text-black font-bold px-6 py-4 rounded-2xl shadow-xl hover:bg-yellow-300 transition text-lg active:scale-95" disabled={saving}>
          {saving ? 'Saving...' : 'Save Session'}
        </button>
        <button type="button" className="bg-gray-600 text-white px-6 py-4 rounded-2xl shadow-xl hover:bg-gray-500 transition text-lg active:scale-95" onClick={onClose} disabled={saving}>
          Cancel
        </button>
      </div>
      {error && <div className="text-red-400 mt-2">{error}</div>}
    </form>
  );
};

WorkoutForm.propTypes = {
  liftName: PropTypes.string.isRequired,
  compoundLiftId: PropTypes.string,
  onClose: PropTypes.func,
  onSessionSaved: PropTypes.func
};

export default WorkoutForm;