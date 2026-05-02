import PropTypes from 'prop-types';
import { toast } from 'react-hot-toast';

const SetRow = ({ 
  set, 
  index, 
  isEditMode, 
  onSetChange, 
  onRemoveSet, 
  canRemove 
}) => {
  const handleInputChange = (field, value) => {
    onSetChange(index, field, value);
  };

  const handleDisabledInputClick = () => {
    if (isEditMode) {
      toast('Disable Edit Mode to enter workout data.');
    }
  };

  return (
    <div className="grid grid-cols-13 gap-3 items-center py-3 bg-gray-800 rounded-2xl mb-3">
      {/* Set Number */}
      <div className="col-span-2 flex items-center justify-center">
        <span className="text-lg font-extrabold text-white bg-gray-900 rounded-full px-4 py-2">
          {index + 1}
        </span>
      </div>

      {/* Previous (Last Workout) */}
      <div className="col-span-3 flex items-center justify-center">
        <span className="text-base text-gray-300 italic">
          {(set.previousReps && set.previousWeight) ? `${set.previousReps} × ${set.previousWeight}kg` : '—'}
        </span>
      </div>

      {/* Reps Input */}
      <div className="col-span-3" onClick={handleDisabledInputClick}>
        <input
          type="number"
          value={set.reps || ''}
          onChange={(e) => handleInputChange('reps', e.target.value)}
          disabled={isEditMode}
          placeholder="0"
          className={`w-full p-3 text-lg rounded-xl text-center transition-all duration-200 outline-none focus:bg-gray-900 focus:text-yellow-400 bg-gray-900 text-white ${isEditMode ? 'pointer-events-none text-gray-400 bg-gray-800' : ''}`}
        />
      </div>

      {/* Weight Input */}
      <div className="col-span-3" onClick={handleDisabledInputClick}>
        <input
          type="number"
          step="0.1"
          value={set.weight || ''}
          onChange={(e) => handleInputChange('weight', e.target.value)}
          disabled={isEditMode}
          placeholder="0"
          className={`w-full p-3 text-lg rounded-xl text-center transition-all duration-200 outline-none focus:bg-gray-900 focus:text-yellow-400 bg-gray-900 text-white ${isEditMode ? 'pointer-events-none text-gray-400 bg-gray-800' : ''}`}
        />
      </div>

      {/* Remove Button */}
      {isEditMode && (
        <div className="col-span-1 flex justify-center">
          <button
            onClick={() => onRemoveSet(index)}
            disabled={!canRemove}
            className={`p-3 rounded-full transition-all duration-200 text-xl ${
              canRemove
                ? 'text-red-500 hover:bg-red-900/20'
                : 'text-gray-500 cursor-not-allowed'
            }`}
            aria-label={`Remove set ${index + 1}`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

SetRow.propTypes = {
  set: PropTypes.shape({
    reps: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    weight: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    previousReps: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    previousWeight: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
  }).isRequired,
  index: PropTypes.number.isRequired,
  isEditMode: PropTypes.bool.isRequired,
  onSetChange: PropTypes.func.isRequired,
  onRemoveSet: PropTypes.func.isRequired,
  canRemove: PropTypes.bool.isRequired
};

export default SetRow; 