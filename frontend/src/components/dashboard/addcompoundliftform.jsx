import React, { useState } from 'react';
import PropTypes from 'prop-types';

const AddCompoundLiftForm = ({ onAddLift }) => {
  const [liftName, setLiftName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = liftName.trim();
    if (!trimmedName) {
      setError('Lift name cannot be blank.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await onAddLift(trimmedName);
      setLiftName('');
    } catch (err) {
      setError(err?.message || 'Failed to add lift.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setLiftName(e.target.value);
    if (error) setError('');
  };

  return (
    <form 
      className="w-full flex gap-3 mb-6 flex-wrap items-center"
      onSubmit={handleSubmit}
      aria-label="Add new compound lift form"
    >
      <input
        type="text"
        className="flex-grow min-w-[150px] px-4 py-3 rounded-xl border-2 border-gray-700 bg-black/80 text-white font-semibold text-base transition-colors focus:border-yellow-400 focus:bg-black focus:outline-none focus:shadow-[0_0_8px_rgba(251,191,36,0.3)] placeholder-gray-400"
        placeholder="New compound lift name"
        maxLength={30}
        value={liftName}
        onChange={handleChange}
        aria-label="New compound lift name"
        required
        disabled={loading}
      />
      <button
        type="submit"
        className="rounded-full bg-yellow-400 text-black font-display font-bold px-8 py-3 text-base shadow-lg hover:bg-yellow-300 transition-colors h-[44px] flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:opacity-60 disabled:cursor-not-allowed"
        aria-label="Add compound lift"
        disabled={loading}
      >
        {loading ? 'Adding...' : 'Add'}
      </button>
      {error && <span className="text-red-400 text-sm ml-2">{error}</span>}
    </form>
  );
};

AddCompoundLiftForm.propTypes = {
  onAddLift: PropTypes.func.isRequired,
};

export default AddCompoundLiftForm;
