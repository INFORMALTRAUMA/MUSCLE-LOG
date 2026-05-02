import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { FaFire } from 'react-icons/fa';

const ExerciseCard = ({ 
  exercise, 
  isEditMode, 
  onExerciseChange, 
  onRemoveExercise, 
  readOnly = false
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const contentRef = useRef(null);
  const [maxHeight, setMaxHeight] = useState('0px');
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(exercise.name);
  const nameInputRef = useRef(null);

  useEffect(() => {
    setTempName(exercise.name);
  }, [exercise.name]);

  useEffect(() => {
    if (isExpanded && contentRef.current) {
      setMaxHeight(contentRef.current.scrollHeight + 'px');
    } else {
      setMaxHeight('0px');
    }
  }, [isExpanded, exercise.sets.length, isEditMode]);

  useEffect(() => {
    if (isEditingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [isEditingName]);

  const handleNameSubmit = () => {
    const trimmed = tempName.trim();
    if (trimmed && trimmed !== exercise.name) {
      onExerciseChange(exercise.id, { ...exercise, name: trimmed });
    }
    setIsEditingName(false);
  };

  const handleSetChange = (index, field, value) => {
    const newSets = [...exercise.sets];
    newSets[index][field] = value;
    onExerciseChange(exercise.id, { ...exercise, sets: newSets });
  };

  const handleAddSet = () => {
    const newSetNumber = exercise.sets.length + 1;
    const newSet = {
      setNumber: newSetNumber,
      reps: '',
      weight: '',
      previousReps: '',
      previousWeight: ''
    };
    const newSets = [...exercise.sets, newSet];
    onExerciseChange(exercise.id, { ...exercise, sets: newSets });
  };

  const handleRemoveSet = (index) => {
    if (exercise.sets.length > 1) {
      const newSets = exercise.sets.filter((_, i) => i !== index);
      const reindexedSets = newSets.map((set, i) => ({
        ...set,
        setNumber: i + 1
      }));
      onExerciseChange(exercise.id, { ...exercise, sets: reindexedSets });
    }
  };

  const handleAddWarmupSet = () => {
    const newSet = {
      setNumber: exercise.sets.length + 1,
      reps: '',
      weight: '',
      previousReps: '',
      previousWeight: '',
      warmup: true
    };
    onExerciseChange(exercise.id, { ...exercise, sets: [...exercise.sets, newSet] });
  };

  // Before rendering sets, sort them so warmup sets come first, then regular sets, preserving their original order within each group.
  const warmupSets = exercise.sets.filter(set => set.warmup);
  const regularSets = exercise.sets.filter(set => !set.warmup);
  const displaySets = [...warmupSets, ...regularSets];

  return (
    <div className="rounded-2xl mb-6 border-2 border-gray-800 shadow-2xl bg-black/90 backdrop-blur-lg overflow-hidden transition-all duration-300">
      {/* Header */}
      <div
        className="flex justify-between items-center px-4 py-4 cursor-pointer select-none border-b border-gray-800 bg-black/80 hover:bg-gray-900 transition-colors"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        style={{ userSelect: 'none' }}
      >
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center justify-center rounded-full border border-yellow-400 bg-black text-yellow-400 shadow-lg transition-transform duration-300 ${isExpanded ? 'rotate-90' : 'rotate-0'}`}
            style={{ minWidth: 40, minHeight: 40 }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </span>
          {isEditMode && isEditingName ? (
            <input
              ref={nameInputRef}
              type="text"
              value={tempName}
              onChange={e => setTempName(e.target.value)}
              onBlur={handleNameSubmit}
              onKeyDown={e => e.key === 'Enter' && handleNameSubmit()}
              className="bg-black border-2 border-yellow-400 rounded-lg px-2 py-1 text-white text-lg font-bold w-40 sm:w-64"
              onClick={e => e.stopPropagation()}
            />
          ) : (
            <>
              <h3 className="text-lg sm:text-2xl font-bold text-white truncate tracking-wide drop-shadow-lg">{exercise.name}</h3>
              {isEditMode && (
                <button
                  onClick={e => { e.stopPropagation(); setIsEditingName(true); }}
                  className="ml-2 text-yellow-400 hover:text-white p-1 rounded-full focus:outline-none"
                  aria-label="Edit exercise name"
                  tabIndex={0}
                  style={{ minWidth: 32, minHeight: 32 }}
                >
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19.5 3 21l1.5-4L16.5 3.5z"/></svg>
                </button>
              )}
            </>
          )}
        </div>
        {isEditMode && (
          <button
            onClick={e => { e.stopPropagation(); onRemoveExercise(exercise.id); }}
            className="p-2 text-red-500 hover:bg-red-900/30 rounded-full transition-colors duration-200 text-xl flex-shrink-0 shadow-lg active:scale-95"
            aria-label="Remove exercise"
            style={{ minWidth: 40, minHeight: 40 }}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>
      {/* Content */}
      <div
        ref={contentRef}
        className={`transition-max-height duration-500 ease-in-out overflow-hidden ${isExpanded ? 'max-h-[2000px]' : 'max-h-0'}`}
        style={{ maxHeight }}
      >
        <div className="px-3 sm:px-6 pt-4 pb-6 bg-gradient-to-br from-gray-900/90 to-black/95">
          {/* Mobile Card Layout */}
          <div className="block sm:hidden space-y-4">
            {displaySets.map((set, index) => (
              <div key={index} className="rounded-xl p-4 flex flex-col gap-2 shadow-lg bg-gray-900/80">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-bold text-yellow-400 text-base">Set {set.warmup ? 'W' : (regularSets.indexOf(set) + 1)}</div>
                  {isEditMode && (
                    <button onClick={() => handleRemoveSet(exercise.sets.indexOf(set))} className={`transition-colors ${exercise.sets.length <= 1 ? 'text-gray-500 cursor-not-allowed' : 'text-red-500 hover:text-red-300'} text-lg`} aria-label={`Remove set`} disabled={exercise.sets.length <= 1}>
                      &times;
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <div className="text-xs text-white mb-1">Previous: <span className="font-semibold">{(set.previousReps && set.previousWeight) ? `${set.previousReps} × ${set.previousWeight}kg` : '—'}</span></div>
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <label className="block text-xs text-gray-300 mb-1">Reps</label>
                      <input type="number" value={set.reps || ''} onChange={e => handleSetChange(exercise.sets.indexOf(set), 'reps', e.target.value)} disabled={readOnly} className={`w-full bg-black rounded-lg px-3 py-2 text-white text-center text-base focus:ring-2 focus:ring-yellow-400 border border-gray-700 ${readOnly ? 'bg-gray-700 cursor-not-allowed' : ''}`} />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs text-gray-300 mb-1">Weight (kg)</label>
                      <input type="number" step="0.1" value={set.weight || ''} onChange={e => handleSetChange(exercise.sets.indexOf(set), 'weight', e.target.value)} disabled={readOnly} className={`w-full bg-black rounded-lg px-3 py-2 text-white text-center text-base focus:ring-2 focus:ring-yellow-400 border border-gray-700 ${readOnly ? 'bg-gray-700 cursor-not-allowed' : ''}`} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* Desktop Grid Layout */}
          <div className="hidden sm:block w-full pb-2">
            <div className="grid grid-cols-12 gap-0 items-center mb-4 px-2">
              <div className="col-span-1 text-center text-yellow-400 font-bold text-base">Set</div>
              <div className="col-span-3 text-center text-gray-300 font-bold text-base">Previous</div>
              <div className="col-span-3 text-center text-gray-300 font-bold text-base">kg</div>
              <div className="col-span-3 text-center text-gray-300 font-bold text-base">Reps</div>
              {isEditMode && <div className="col-span-2"></div>}
            </div>
            <div className="flex flex-col gap-2">
              {displaySets.map((set, index) => (
                <div key={index} className="grid grid-cols-12 gap-0 items-center rounded-xl px-2 py-3 shadow-sm bg-black/80">
                  <div className="col-span-1 flex items-center justify-center">
                    <span className="text-base font-bold text-white bg-gray-900 rounded-full px-4 py-2 shadow">{set.warmup ? 'W' : (regularSets.indexOf(set) + 1)}</span>
                  </div>
                  <div className="col-span-3 text-center text-gray-400 text-base">{(set.previousReps && set.previousWeight) ? `${set.previousReps} × ${set.previousWeight}` : '—'}</div>
                  <div className="col-span-3 text-center">
                    <input type="number" step="0.1" value={set.weight || ''} onChange={e => handleSetChange(exercise.sets.indexOf(set), 'weight', e.target.value)} disabled={readOnly} className={`w-full bg-black rounded-lg px-3 py-2 text-white text-center text-base focus:ring-2 focus:ring-yellow-400 border border-gray-700 ${readOnly ? 'bg-gray-700 cursor-not-allowed' : ''}`} placeholder="kg" />
                  </div>
                  <div className="col-span-3 text-center">
                    <input type="number" value={set.reps || ''} onChange={e => handleSetChange(exercise.sets.indexOf(set), 'reps', e.target.value)} disabled={readOnly} className={`w-full bg-black rounded-lg px-3 py-2 text-white text-center text-base focus:ring-2 focus:ring-yellow-400 border border-gray-700 ${readOnly ? 'bg-gray-700 cursor-not-allowed' : ''}`} placeholder="Reps" />
                  </div>
                  {isEditMode && (
                    <div className="col-span-2 flex justify-center">
                      <button onClick={() => handleRemoveSet(exercise.sets.indexOf(set))} className={`transition-colors text-xl ${exercise.sets.length <= 1 ? 'text-gray-500 cursor-not-allowed' : 'text-red-500 hover:text-red-300'} rounded-full p-2`} aria-label={`Remove set`} disabled={exercise.sets.length <= 1}>
                        &times;
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          {isEditMode && (
            <div className="mt-6 flex flex-col items-center gap-2">
              <button
                onClick={handleAddWarmupSet}
                className="w-full sm:w-2/3 bg-primary hover:bg-primary-hover text-white font-bold py-2 px-4 rounded-md transition-colors flex items-center gap-2 active:scale-95"
              >
                <FaFire className="text-yellow-200 text-xl" /> Add Warmup Set
              </button>
              <button
                onClick={handleAddSet}
                className="w-full sm:w-2/3 px-8 py-4 bg-yellow-400 text-black rounded-2xl text-lg font-bold shadow-xl hover:bg-yellow-300 transition-colors flex items-center gap-3 active:scale-95"
              >
                <span className="text-2xl">+</span> Add Set
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

ExerciseCard.propTypes = {
  exercise: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    sets: PropTypes.arrayOf(
      PropTypes.shape({
        reps: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        weight: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        previousReps: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        previousWeight: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
      })
    ).isRequired
  }).isRequired,
  isEditMode: PropTypes.bool.isRequired,
  onExerciseChange: PropTypes.func.isRequired,
  onRemoveExercise: PropTypes.func.isRequired,
  readOnly: PropTypes.bool
};

export default ExerciseCard; 