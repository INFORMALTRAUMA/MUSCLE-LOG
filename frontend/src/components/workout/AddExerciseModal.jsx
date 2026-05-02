import { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';

const AddExerciseModal = ({ isOpen, onClose, onAddExercise }) => {
  const [exerciseName, setExerciseName] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleAdd = () => {
    if (exerciseName.trim()) {
      onAddExercise(exerciseName.trim());
      handleClose();
    }
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setExerciseName('');
    }, 300); // Wait for transition
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-end justify-center transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-60"
        onClick={handleClose}
      />
      
      {/* Modal */}
      <div className={`relative w-full max-w-md bg-[#1e293b] rounded-t-2xl shadow-2xl border-2 border-primary transform transition-transform duration-300 ease-out ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}>
        {/* Handle */}
        <div className="flex justify-center pt-4 pb-3">
          <div className="w-16 h-1.5 bg-gray-600 rounded-full" />
        </div>

        {/* Header */}
        <div className="px-8 py-5 border-b-2 border-gray-700">
          <h2 className="text-2xl font-extrabold text-white">
            Add Exercise
          </h2>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="space-y-6">
            <div>
              <label htmlFor="exercise-name" className="block text-lg font-bold text-gray-300 mb-3">
                Exercise Name
              </label>
              <input
                id="exercise-name"
                ref={inputRef}
                type="text"
                value={exerciseName}
                onChange={(e) => setExerciseName(e.target.value)}
                placeholder="Enter exercise name..."
                className="w-full p-4 text-lg border-2 border-gray-600 rounded-xl bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                maxLength={50}
              />
            </div>
            
            <button
              onClick={handleAdd}
              disabled={!exerciseName.trim()}
              className="w-full p-4 text-lg font-bold text-white bg-primary rounded-xl hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 shadow-xl active:scale-95"
            >
              Add Exercise
            </button>
          </div>
        </div>

        {/* Close Button */}
        <div className="px-8 py-5 mt-2 border-t-2 border-gray-700">
          <button
            onClick={handleClose}
            className="w-full p-4 text-lg font-bold text-gray-300 border-2 border-gray-600 rounded-xl hover:bg-gray-700 transition-colors duration-200 shadow-xl active:scale-95"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

AddExerciseModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onAddExercise: PropTypes.func.isRequired
};

export default AddExerciseModal; 