import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { FaEdit, FaTrashAlt } from 'react-icons/fa';

const useCollapse = (initialState = false, dependencies = []) => {
  const [collapsed, setCollapsed] = useState(initialState);
  const contentRef = useRef(null);
  const [contentHeight, setContentHeight] = useState('auto');

  useEffect(() => {
    if (contentRef.current) {
      if (!collapsed) {
        setContentHeight(`${contentRef.current.scrollHeight}px`);
      } else {
        setContentHeight('0px');
      }
    }
  }, [collapsed, ...dependencies]);

  const toggleCollapse = () => setCollapsed(prev => !prev);

  return {
    collapsed,
    toggleCollapse,
    contentRef,
    contentHeight,
    setCollapsed
  };
};

const ExercisePanel = ({ 
  exercise, 
  editMode, 
  onNameChange, 
  onSetsChange, 
  onDelete, 
  readOnly = false
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(exercise.name);
  const inputRef = useRef(null);
  
  const {
    collapsed,
    toggleCollapse,
    contentRef,
    contentHeight
  } = useCollapse(false, [exercise.sets.length, isEditing]);

  // New state to control mounting
  const [shouldRenderContent, setShouldRenderContent] = useState(true);

  useEffect(() => {
    if (!collapsed) {
      setShouldRenderContent(true);
    }
  }, [collapsed]);

  useEffect(() => {
    const node = contentRef.current;
    if (!node) return;
    const handleTransitionEnd = () => {
      if (collapsed) setShouldRenderContent(false);
    };
    node.addEventListener('transitionend', handleTransitionEnd);
    return () => node.removeEventListener('transitionend', handleTransitionEnd);
  }, [collapsed, contentRef]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    setTempName(exercise.name);
  }, [exercise.name]);

  const handleNameSubmit = () => {
    const trimmed = tempName.trim();
    if (trimmed) {
      if (trimmed !== exercise.name) {
        onNameChange(trimmed);
      }
      setIsEditing(false);
    } else {
      setTempName(exercise.name);
      setIsEditing(false);
    }
  };

  const handleSetChange = (index, field, value) => {
    const newSets = [...exercise.sets];
    newSets[index][field] = value;
    onSetsChange(newSets);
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
    onSetsChange(newSets);
  };

  const handleRemoveSet = (index) => {
    if (exercise.sets.length > 1) {
      const newSets = exercise.sets.filter((_, i) => i !== index);
      // Reindex the sets
      const reindexedSets = newSets.map((set, i) => ({
        ...set,
        setNumber: i + 1
      }));
      onSetsChange(reindexedSets);
    }
  };

  return (
    <div className="bg-dark-card rounded-2xl p-0 mb-6 border-2 border-primary shadow-2xl transition-all duration-300">
      <div
        className="flex justify-between items-center px-4 sm:px-6 py-4 cursor-pointer select-none border-b border-primary/30 rounded-t-2xl bg-dark-card hover:bg-dark transition-colors"
        onClick={toggleCollapse}
        aria-expanded={!collapsed}
        style={{ userSelect: 'none' }}
      >
        <div className="flex items-center gap-3">
          <span
            className={`inline-block transition-transform duration-300 text-primary bg-dark border border-primary rounded-full p-2 mr-2 ${collapsed ? 'rotate-0' : 'rotate-90'}`}
            style={{ minWidth: 32, minHeight: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </span>
          {!isEditing ? (
            <h3 className="text-2xl font-extrabold text-white truncate">{exercise.name}</h3>
          ) : (
            <input
              ref={inputRef}
              type="text"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onBlur={handleNameSubmit}
              onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
              className="bg-dark border-2 border-primary rounded-lg px-4 py-3 text-white w-full text-lg font-bold"
              onClick={e => e.stopPropagation()}
            />
          )}
        </div>
        {editMode && (
          <div className="flex gap-2" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setIsEditing(true)}
              className="text-primary hover:text-white"
              aria-label="Edit exercise name"
            >
              <FaEdit />
            </button>
            <button
              onClick={onDelete}
              className="text-red-500 hover:text-red-300"
              aria-label="Delete exercise"
            >
              <FaTrashAlt />
            </button>
          </div>
        )}
      </div>
      {!collapsed && (
        <div className="px-4 sm:px-6 pt-4 pb-6">
          {!editMode && (
            <div className="mb-3 p-2 bg-green-900 bg-opacity-30 border border-green-500 rounded text-green-300 text-sm text-center">
              ✓ Enter your workout data below
              {exercise.sets.some(set => set.previousReps || set.previousWeight) && (
                <span className="block text-xs mt-1">📊 Previous workout data shown for reference</span>
              )}
            </div>
          )}

          {editMode && (
            <div className="mb-3 p-2 bg-yellow-900 bg-opacity-30 border border-yellow-500 rounded text-yellow-300 text-sm text-center">
              ⚠ Edit mode: Data entry disabled. You can add/remove sets and edit exercise names.
            </div>
          )}

          {/* Card layout for mobile, table for desktop */}
          {readOnly ? (
            <>
              {/* Mobile Card Layout */}
              <div className="block sm:hidden space-y-3">
                {exercise.sets.map((set, index) => (
                  <div key={index} className="bg-dark-card rounded-xl p-3 flex items-center justify-between shadow border border-gray-700">
                    <div>
                      <div className="font-bold text-yellow-300 text-sm mb-1">Set {index + 1}</div>
                      <div className="text-xs text-white">Reps: <span className="font-semibold">{set.previousReps || '-'}</span></div>
                      <div className="text-xs text-white">Weight: <span className="font-semibold">{set.previousWeight || '-'}</span></div>
                    </div>
                  </div>
                ))}
              </div>
              {/* Desktop Table Layout */}
              <div className="hidden sm:block w-full overflow-x-auto pb-2">
                <table className="min-w-[500px] w-full border-collapse text-base" style={{ background: '#000' }}>
                  {!collapsed && (
                    <thead>
                      <tr className="bg-primary">
                        <th className="py-3 px-2 text-white font-bold">Set</th>
                        <th className="py-3 px-2 text-white font-bold">Reps</th>
                        <th className="py-3 px-2 text-white font-bold">Weight (kg)</th>
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {exercise.sets.map((set, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-dark-card' : 'bg-dark'}>
                        <td className="py-3 px-2 text-center text-white">{index + 1}</td>
                        <td className="py-3 px-2 text-center text-gray-400 text-xs">{set.previousReps || '-'}</td>
                        <td className="py-3 px-2 text-center text-gray-400 text-xs">{set.previousWeight || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <>
              {/* Mobile Card Layout */}
              <div className="block sm:hidden space-y-3">
                {exercise.sets.map((set, index) => (
                  <div key={index} className="bg-dark-card rounded-xl p-3 flex items-center justify-between shadow border border-gray-700">
                    <div>
                      <div className="font-bold text-yellow-300 text-sm mb-1">Set {index + 1}</div>
                      <div className="text-xs text-white mb-1">Previous: <span className="font-semibold">{(set.previousReps && set.previousWeight) ? `${set.previousReps} × ${set.previousWeight}kg` : '—'}</span></div>
                      <div className="flex gap-2">
                        <div className="text-xs text-white">Reps: <input type="number" value={set.reps || ''} onChange={(e) => handleSetChange(index, 'reps', e.target.value)} disabled={editMode} className={`w-14 bg-dark border-2 border-gray-600 rounded-lg px-2 py-1 text-white text-center text-xs ${editMode ? 'bg-gray-700 cursor-not-allowed' : ''}`} /></div>
                        <div className="text-xs text-white">Weight: <input type="number" step="0.1" value={set.weight || ''} onChange={(e) => handleSetChange(index, 'weight', e.target.value)} disabled={editMode} className={`w-16 bg-dark border-2 border-gray-600 rounded-lg px-2 py-1 text-white text-center text-xs ${editMode ? 'bg-gray-700 cursor-not-allowed' : ''}`} /></div>
                      </div>
                    </div>
                    {editMode && (
                      <button onClick={() => handleRemoveSet(index)} className={`ml-2 transition-colors ${exercise.sets.length <= 1 ? 'text-gray-500 cursor-not-allowed' : 'text-red-500 hover:text-red-300'}`} aria-label={`Remove set ${index + 1}`} disabled={exercise.sets.length <= 1}>
                        <FaTrashAlt />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {/* Desktop Table Layout */}
              <div className="hidden sm:block w-full overflow-x-auto pb-2">
                <table className="min-w-[500px] w-full border-collapse text-base" style={{ background: '#000' }}>
                  {!collapsed && (
                    <thead>
                      <tr className="bg-primary">
                        <th className="py-3 px-2 text-white font-bold">Set</th>
                        <th className="py-3 px-2 text-white font-bold">Previous</th>
                        <th className="py-3 px-2 text-white font-bold">Reps</th>
                        <th className="py-3 px-2 text-white font-bold">Weight (kg)</th>
                        {editMode && (
                          <th className="py-3 px-2 text-white font-bold text-base">Remove</th>
                        )}
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {exercise.sets.map((set, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-dark-card' : 'bg-dark'}>
                        <td className="py-3 px-2 text-center text-white">{index + 1}</td>
                        <td className="py-3 px-2 text-center text-gray-400 text-xs">{(set.previousReps && set.previousWeight) ? `${set.previousReps} × ${set.previousWeight}kg` : '—'}</td>
                        <td className="py-3 px-2">
                          <input type="number" value={set.reps || ''} onChange={(e) => handleSetChange(index, 'reps', e.target.value)} disabled={editMode} className={`w-full bg-dark border-2 border-gray-600 rounded-lg px-3 py-2 text-white text-center text-lg ${editMode ? 'bg-gray-700 cursor-not-allowed' : ''}`} />
                        </td>
                        <td className="py-3 px-2">
                          <input type="number" step="0.1" value={set.weight || ''} onChange={(e) => handleSetChange(index, 'weight', e.target.value)} disabled={editMode} className={`w-full bg-dark border-2 border-gray-600 rounded-lg px-3 py-2 text-white text-center text-lg ${editMode ? 'bg-gray-700 cursor-not-allowed' : ''}`} />
                        </td>
                        {editMode && (
                          <td className="py-3 px-2 text-center">
                            <button onClick={() => handleRemoveSet(index)} className={`transition-colors ${exercise.sets.length <= 1 ? 'text-gray-500 cursor-not-allowed' : 'text-red-500 hover:text-red-300'}`} aria-label={`Remove set ${index + 1}`} disabled={exercise.sets.length <= 1}>
                              <FaTrashAlt />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {editMode && (
            <div className="mt-4 flex justify-center">
              <button
                onClick={handleAddSet}
                className="px-6 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl text-base font-bold transition-colors flex items-center gap-2 shadow-xl active:scale-95"
              >
                <span className="text-xl">+</span> Add Set ({exercise.sets.length + 1})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

ExercisePanel.propTypes = {
  exercise: PropTypes.shape({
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
  editMode: PropTypes.bool.isRequired,
  onNameChange: PropTypes.func.isRequired,
  onSetsChange: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  readOnly: PropTypes.bool
};

export default ExercisePanel;