import React, { useState } from 'react';
import PropTypes from 'prop-types';

const AddMuscleForm = ({ onAddMuscle }) => {
  const [muscleName, setMuscleName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = muscleName.trim();
    
    if (!trimmedName) {
      alert('Muscle name cannot be blank.');
      return;
    }
    
    onAddMuscle(trimmedName);
    setMuscleName('');
  };

  return (
    <form 
      className="w-full flex gap-3 mb-6 flex-wrap items-center"
      onSubmit={handleSubmit}
      aria-label="Add new muscle form"
    >
      <input
        type="text"
        className="flex-grow min-w-[150px] px-4 py-3 rounded-xl border-2 border-gray-700 bg-black/80 text-white font-semibold text-base transition-colors focus:border-yellow-400 focus:bg-black focus:outline-none focus:shadow-[0_0_8px_rgba(251,191,36,0.3)] placeholder-gray-400"
        placeholder="New muscle group name"
        maxLength={30}
        value={muscleName}
        onChange={(e) => setMuscleName(e.target.value)}
        aria-label="New muscle group name"
        required
      />
      <button
        type="submit"
        className="rounded-full bg-yellow-400 text-black font-display font-bold px-8 py-3 text-base shadow-lg hover:bg-yellow-300 transition-colors h-[44px] flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-yellow-400"
        aria-label="Add muscle"
      >
        Add
      </button>
    </form>
  );
};

AddMuscleForm.propTypes = {
  onAddMuscle: PropTypes.func.isRequired,
};

export default AddMuscleForm;