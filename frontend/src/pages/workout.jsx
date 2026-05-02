import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/ui/header';
import backgroundVideo from '../assets/b3.mp4';
import ExercisePanel from '../components/workout/exercisepanel';
import WorkoutForm from '../components/workout/workoutform';
import SessionTimer from '../components/workout/sessiontimer';
import RecoveryTimer from '../components/workout/recoverytimer';
import WorkoutSessionSummary from '../components/workout/WorkoutSessionSummary';
import ToggleSwitch from '../components/ui/toggleswitch';
import Footer from '../components/ui/footer';
import { FaDumbbell, FaClock, FaPlus, FaEdit, FaTrashAlt, FaFlagCheckered } from 'react-icons/fa';
import api from '../api/axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import BackgroundVideo from '../components/BackgroundVideo';

function ConfirmDialog({ message, onConfirm, onCancel }) {
  console.log('ConfirmDialog rendered');
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
      <div className="bg-[#1e293b] rounded-xl w-full max-w-sm p-6 shadow-lg border border-[#4a43f9]">
        <p className="text-white text-center mb-6">{message}</p>
        <div className="flex flex-col sm:flex-row justify-center gap-4 flex-wrap">
          <button
            onClick={() => { console.log('ConfirmDialog YES clicked'); onConfirm(); }}
            className="bg-[#4a43f9] hover:bg-[#5c54ff] text-white font-semibold py-2 px-6 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5c54ff] w-full sm:w-auto transition-colors"
            type="button"
            aria-label="Confirm action"
          >
            Yes
          </button>
          <button
            onClick={onCancel}
            className="bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-6 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 w-full sm:w-auto transition-colors"
            type="button"
            aria-label="Cancel action"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function AddExerciseDialog({ onAdd, onCancel }) {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleAdd = () => {
    const trimmed = inputValue.trim();
    if (trimmed.length > 0) {
      onAdd(trimmed);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
      <div className="bg-[#1e293b] rounded-xl w-full max-w-sm p-6 shadow-lg border border-[#4a43f9]">
        <label
          htmlFor="exerciseNameInput"
          className="block text-white font-semibold mb-2 text-center text-lg"
        >
          Enter Exercise Name
        </label>
        <input
          id="exerciseNameInput"
          ref={inputRef}
          type="text"
          maxLength={50}
          className="exercise-input w-full border rounded-md py-2 px-3 mb-6 focus:outline-none text-center text-lg text-white placeholder-[#7a7de3]"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Exercise name input"
          placeholder="e.g. Barbell Squat"
        />
        <div className="flex flex-col sm:flex-row justify-center gap-4 flex-wrap">
          <button
            onClick={handleAdd}
            className="bg-[#4a43f9] hover:bg-[#5c54ff] text-white font-semibold py-2 px-6 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5c54ff] w-full sm:w-auto transition-colors"
            type="button"
            aria-label="Add exercise"
          >
            Add
          </button>
          <button
            onClick={onCancel}
            className="bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-6 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 w-full sm:w-auto transition-colors"
            type="button"
            aria-label="Cancel adding exercise"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function ExerciseCard({ exercise, editMode, onNameChange, onSetsChange }) {
  const { name, setsCount } = exercise;
  const [sets, setSets] = useState(
    Array.from({ length: setsCount }, (_, i) => ({
      setNumber: i + 1,
      reps: '',
      weight: '',
    }))
  );
  const [confirmDeleteIndex, setConfirmDeleteIndex] = useState(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(name);
  const inputRef = useRef(null);

  useEffect(() => {
    setTempName(name);
  }, [name]);

  useEffect(() => {
    if (isEditingName && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditingName]);

  useEffect(() => {
    onSetsChange(sets);
  }, [sets]);

  const reindexSets = (setsArray) =>
    setsArray.map((set, i) => ({ ...set, setNumber: i + 1 }));

  const handleInputChange = (index, field, value) => {
    const newSets = [...sets];
    newSets[index][field] = value;
    setSets(newSets);
  };

  const requestDeleteSet = (index) => {
    const set = sets[index];
    const hasValues =
      (set.reps !== '' && set.reps !== null) ||
      (set.weight !== '' && set.weight !== null);

    if (hasValues) {
      setConfirmDeleteIndex(index);
    } else {
      deleteSet(index);
    }
  };

  const deleteSet = (index) => {
    const newSets = [...sets];
    newSets.splice(index, 1);
    setSets(reindexSets(newSets));
    setConfirmDeleteIndex(null);
  };

  const cancelDelete = () => {
    setConfirmDeleteIndex(null);
  };

  const handleNameSubmit = () => {
    const trimmed = tempName.trim();
    if (trimmed.length === 0) {
      setTempName(name);
    } else {
      if (trimmed !== name) {
        onNameChange(trimmed);
      }
    }
    setIsEditingName(false);
  };

  const handleNameKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleNameSubmit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setTempName(name);
      setIsEditingName(false);
    }
  };

  return (
    <div
      className={`transition-all duration-500 ${collapsed ? 'max-h-0 p-0 m-0 pointer-events-none opacity-0 border-0 shadow-none' : 'max-h-[1000px] opacity-100'} overflow-hidden`}
    >
      <main className="flex flex-col bg-[#1e293b] p-4 sm:p-6 rounded-2xl shadow-2xl w-full max-w-4xl mx-auto mb-6 border border-[#4a43f9] pb-[env(safe-area-inset-bottom)]">
        <header className="mb-4 flex flex-col sm:flex-row sm:justify-center sm:items-center gap-2">
          {!editMode && (
            <h1
              className="text-2xl font-bold text-white truncate text-center w-full"
              aria-label={`Exercise name: ${name}`}
            >
              {name}
            </h1>
          )}
          {editMode && !isEditingName && (
            <>
              <h1
                className="text-2xl font-bold text-white truncate cursor-pointer w-full text-center"
                tabIndex={0}
                role="textbox"
                aria-label={`Exercise name: ${name}. Click or press Enter to edit.`}
                onClick={() => setIsEditingName(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsEditingName(true);
                  }
                }}
              >
                {name}
              </h1>
              <button
                type="button"
                aria-label="Edit exercise name"
                onClick={() => setIsEditingName(true)}
                className="text-[#7a7de3] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#5c54ff] rounded p-1 self-center sm:self-auto"
              >
                <i className="fas fa-edit" aria-hidden="true"></i>
              </button>
            </>
          )}
          {editMode && isEditingName && (
            <input
              ref={inputRef}
              type="text"
              className="exercise-input w-full max-w-xs sm:max-w-md text-center border rounded-md py-1 px-3 focus:outline-none text-lg font-semibold text-white"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onBlur={handleNameSubmit}
              onKeyDown={handleNameKeyDown}
              aria-label="Edit exercise name input"
              maxLength={50}
            />
          )}
        </header>

        <section>
          <table className="w-full border-collapse border border-[#334155] text-center text-sm">
            <thead className="bg-[#4a43f9] sticky top-0 z-10">
              <tr>
                <th className="border border-[#334155] py-2 px-2 font-semibold text-white">
                  Set
                </th>
                <th className="border border-[#334155] py-2 px-2 font-semibold text-white">
                  Reps
                </th>
                <th className="border border-[#334155] py-2 px-2 font-semibold text-white">
                  Weight (kg)
                </th>
                {editMode && (
                  <th className="border border-[#334155] py-2 px-2 font-semibold text-white">
                    Delete
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {sets.map(({ setNumber, reps, weight }, i) => (
                <tr key={setNumber} className="even:bg-[#12182b]">
                  <td className="border border-[#334155] py-2 px-2 text-white font-medium">
                    {setNumber}
                  </td>
                  <td className="border border-[#334155] py-2 px-2">
                    <input
                      type="number"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      min="0"
                      className={`w-full text-center bg-[#1e293b] border border-[#334155] rounded-md py-1 px-2 focus:outline-none focus:ring-2 focus:ring-[#5c54ff] text-white ${
                        editMode ? 'bg-[#12182b] cursor-not-allowed' : ''
                      }`}
                      value={reps}
                      onChange={(e) =>
                        handleInputChange(i, 'reps', e.target.value)
                      }
                      aria-label={`Reps for set ${setNumber}`}
                      disabled={editMode}
                    />
                  </td>
                  <td className="border border-[#334155] py-2 px-2">
                    <input
                      type="number"
                      inputMode="decimal"
                      step="0.1"
                      min="0"
                      className={`w-full text-center bg-[#1e293b] border border-[#334155] rounded-md py-1 px-2 focus:outline-none focus:ring-2 focus:ring-[#5c54ff] text-white ${
                        editMode ? 'bg-[#12182b] cursor-not-allowed' : ''
                      }`}
                      value={weight}
                      onChange={(e) =>
                        handleInputChange(i, 'weight', e.target.value)
                      }
                      aria-label={`Weight for set ${setNumber} in kilograms`}
                      disabled={editMode}
                    />
                  </td>
                  {editMode && (
                    <td className="border border-[#334155] py-2 px-2">
                      <button
                        type="button"
                        onClick={() => requestDeleteSet(i)}
                        aria-label={`Delete set ${setNumber}`}
                        className="text-red-400 hover:text-red-300 focus:outline-none focus:ring-2 focus:ring-red-500 rounded text-lg select-none"
                        style={{ lineHeight: 1 }}
                      >
                        <i className="fas fa-trash-alt"></i>
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {sets.length === 0 && (
                <tr>
                  <td
                    colSpan={editMode ? 4 : 3}
                    className="py-6 text-center text-gray-400 text-sm"
                  >
                    No sets available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        {confirmDeleteIndex !== null && (
          <ConfirmDialog
            message="Are you sure you want to delete this set?"
            onConfirm={() => deleteSet(confirmDeleteIndex)}
            onCancel={cancelDelete}
          />
        )}
      </main>
    </div>
  );
}

const WorkoutPage = () => {
  const { planId, muscleGroup } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const [exercises, setExercises] = useState([]);
  const [planName, setPlanName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [timer, setTimer] = useState(0);
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [showEndSessionDialog, setShowEndSessionDialog] = useState(false);
  const [showSessionSummary, setShowSessionSummary] = useState(false);
  const [showAddExerciseDialog, setShowAddExerciseDialog] = useState(false);
  const [savingSession, setSavingSession] = useState(false);

  // Get muscle group from URL params or fallback to 'Workout'
  const currentMuscleGroup = muscleGroup || 'Workout';

  useEffect(() => {
    const fetchWorkoutData = async () => {
      setLoading(true);
      setError(null);
      try {
        if (!planId) {
          // If there's no plan, start a new, empty workout in edit mode
          setExercises([
            {
              id: Date.now(),
              name: 'New Exercise',
              setsCount: 5,
              sets: Array(5).fill(null).map((_, i) => ({ setNumber: i + 1, reps: '', weight: '' })),
              isNew: true,
            },
          ]);
          setPlanName(`${currentMuscleGroup} Workout`);
          setEditMode(false);
          setLoading(false);
          return;
        }

        // Try to fetch the last workout for the plan first
        try {
          const lastWorkoutRes = await api.get(`/workouts/last?planId=${encodeURIComponent(planId)}`);
          if (lastWorkoutRes.data) {
            const lastWorkout = lastWorkoutRes.data;
            setPlanName(lastWorkout.name);
            const newExercises = lastWorkout.exercises.map((ex) => ({
              id: ex._id || Math.random().toString(),
              name: ex.name,
              sets: ex.sets.map(set => ({ 
                ...set, 
                reps: '', 
                weight: '',
                previousReps: set.reps || '',
                previousWeight: set.weight || ''
              })),
              isNew: false
            }));
            setExercises(newExercises);
            setLoading(false);
            return;
          }
        } catch (err) {
          if (err.response && err.response.status !== 404) {
            throw err; // Re-throw if it's not a 'Not Found' error
          }
          // If 404, it means no last workout exists, so we'll load the plan template next.
          console.log('No previous workout for this plan. Loading plan template.');
        }

        // If no last workout, fetch the plan template
        const planResponse = await api.get(`/workout-plans/${planId}`);
        if (planResponse.data) {
          const plan = planResponse.data;
          setPlanName(plan.name);
          if (plan.exercises && plan.exercises.length > 0) {
            const planExercises = plan.exercises.map((ex) => ({
              id: ex._id || Math.random().toString(),
              name: ex.name,
              sets: Array(ex.sets?.length > 0 ? ex.sets.length : 5).fill(null).map((_, i) => ({ setNumber: i + 1, reps: '', weight: '' })),
              isNew: false
            }));
            setExercises(planExercises);
          } else {
            // If plan has no exercises, start with one empty exercise in edit mode
            setExercises([
              {
                id: Date.now(),
                name: 'New Exercise',
                setsCount: 5,
                sets: Array(5).fill(null).map((_, i) => ({ setNumber: i + 1, reps: '', weight: '' })),
                isNew: true,
              },
            ]);
            setEditMode(true);
          }
        } else {
          throw new Error('Workout plan not found');
        }

      } catch (err) {
        console.error('Error fetching workout data:', err);
        setError('Failed to load workout data. The plan may not exist or the server is down.');
        toast.error('Failed to load workout data.');
      } finally {
        setLoading(false);
      }
    };

    fetchWorkoutData();
  }, [planId, currentMuscleGroup, user]);
  
  // Handlers for adding/removing exercises and sets, ending session, etc.
  const addExercise = (name) => {
    if (name) {
      const newExercise = {
        id: Date.now(),
        name: name,
        setsCount: 5, // Default sets count
        sets: Array(5).fill(null).map((_, i) => ({ setNumber: i + 1, reps: '', weight: '' })),
        isNew: true,
      };
      setExercises([...exercises, newExercise]);
    }
    setShowAddExerciseDialog(false);
  };

  const removeExercise = (id) => {
    setExercises(exercises.filter(ex => ex.id !== id));
  };

  const handleSetsChange = (id, newSets) => {
    setExercises(prevExercises => {
      const updatedExercises = prevExercises.map(ex => (ex.id === id ? { ...ex, sets: newSets } : ex));
      return updatedExercises;
    });
  };
  
  const handleNameChange = (id, newName) => {
    setExercises(prevExercises =>
      prevExercises.map(ex => (ex.id === id ? { ...ex, name: newName } : ex))
    );
  };
  
  const startSession = () => {
    setSessionStarted(true);
    setSessionStartTime(new Date());
  };

  const endSession = async () => {
    setShowEndSessionDialog(false);
    console.log('endSession called');

    if (exercises.length === 0) {
      toast.error('No exercises in this session. Workout not saved.');
      navigate('/dashboard');
      return;
    }

    // If sessionStartTime is not set, set it now
    if (!sessionStartTime) {
      console.log('sessionStartTime was null, setting to now');
      setSessionStartTime(new Date());
    }

    // Show session summary modal
    setShowSessionSummary(true);
    console.log('showSessionSummary set to true');
  };

  const saveWorkoutSession = async () => {
    const sessionEndTime = new Date();
    // Do not filter sets; save all sets as entered
    const workoutData = {
      name: planName || `${currentMuscleGroup} Workout`,
      exercises: exercises,
      muscleGroup: currentMuscleGroup,
      duration: timer,
      planId: planId,
    };

    const historyData = {
      sessionStartTime: sessionStartTime,
      sessionEndTime: sessionEndTime,
      totalDuration: timer,
      workoutName: workoutData.name,
      muscleGroup: currentMuscleGroup,
      planId: planId,
      exercises: exercises
    };

    try {
      setSavingSession(true);
      // Save to workout history
      await api.post('/workout-history', historyData);
      // Also save to regular workouts (existing functionality)
      await api.post('/workouts', workoutData);
      toast.success('Workout session saved to history!');
      setShowSessionSummary(false);
      navigate(`/dashboard`);
    } catch (error) {
      toast.error('Failed to save workout session.');
      console.error('Error saving workout:', error);
    } finally {
      setSavingSession(false);
    }
  };

  const cancelSessionSummary = () => {
    setShowSessionSummary(false);
    navigate('/dashboard');
  };

  const confirmEndSession = () => {
    console.log('confirmEndSession called');
    setShowEndSessionDialog(true);
  };
  const cancelEndSession = () => setShowEndSessionDialog(false);

  // Render logic
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#12182b]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#4a43f9]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#12182b] text-white p-4">
        <div className="text-center">
          <p className="text-xl text-red-400">{error}</p>
          <button onClick={() => navigate('/dashboard')} className="mt-4 px-4 py-2 bg-[#4a43f9] rounded hover:bg-[#5c54ff]">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-black text-white relative overflow-hidden">
      {/* Video Background */}
      <BackgroundVideo src={backgroundVideo} />
      
      {/* Overlay for readability */}
      <div className="fixed top-0 left-0 w-full h-full bg-black/80 md:bg-black/70 z-10 pointer-events-none" />
      <Header title="Workout Session" />
      <div className="w-full max-w-lg mx-auto p-4 sm:p-8 relative z-20 flex flex-col gap-6 mt-8 rounded-3xl bg-white/5 shadow-2xl backdrop-blur-md border border-white/10">
        <div className="text-center mb-2">
          <h1 className="text-3xl font-extrabold uppercase tracking-wider text-white drop-shadow-lg mb-1">{planName}</h1>
          <div className="flex justify-center gap-4 mt-2">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#232b3e] to-[#1a1f2b] shadow-lg border border-white/10">
              <FaClock className="text-yellow-400 text-lg" />
              <span className="font-semibold text-lg tracking-wide">
                <SessionTimer onTick={setTimer} />
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#232b3e] to-[#1a1f2b] shadow-lg border border-white/10">
              <FaDumbbell className="text-blue-400 text-lg" />
              <span className="font-semibold text-lg tracking-wide">Sets: {exercises.reduce((acc, ex) => acc + (ex.setsCount || 0), 0)}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-bold tracking-wide">Exercises</h2>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-300 mr-1">Edit Mode</span>
            <ToggleSwitch checked={editMode} onChange={setEditMode} label="Edit Mode" />
          </div>
        </div>

        <div className="mb-2">
          {editMode ? (
            <div className="p-3 bg-blue-900/40 border border-blue-500/30 rounded-lg text-blue-200 text-sm shadow-inner">
              📝 <strong>Edit Mode:</strong> Add/remove exercises, edit names, manage sets.
            </div>
          ) : (
            <div className="p-3 bg-green-900/40 border border-green-500/30 rounded-lg text-green-200 text-sm shadow-inner">
              💪 <strong>Workout Mode:</strong> Enter reps and weight for each set.
            </div>
          )}
        </div>

        {!sessionStarted && (
          <div className="flex flex-col items-center justify-center py-12">
            <h2 className="text-2xl font-semibold text-white mb-4">Ready to start your workout?</h2>
            <button
              className="px-8 py-3 bg-gradient-to-r from-yellow-400 to-yellow-300 text-black rounded-full hover:from-yellow-300 hover:to-yellow-200 transition-all text-lg font-bold shadow-lg border-none active:scale-95"
              onClick={startSession}
            >
              Start New Session
            </button>
          </div>
        )}
        {sessionStarted && (
          <div className="flex flex-col gap-6">
            {exercises.map((exercise) => (
              <div className="rounded-2xl bg-white/10 backdrop-blur-md shadow-lg p-4 transition-transform hover:scale-[1.02] border border-white/10" key={exercise.id}>
                <ExerciseCard 
                  exercise={exercise} 
                  onSetsChange={(newSets) => handleSetsChange(exercise.id, newSets)}
                  onNameChange={(newName) => handleNameChange(exercise.id, newName)}
                  onDelete={() => removeExercise(exercise.id)}
                  editMode={editMode}
                />
              </div>
            ))}
          </div>
        )}
        
        {editMode && (
          <button
            onClick={() => setShowAddExerciseDialog(true)}
            className="w-full py-3 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-300 text-black font-bold text-base shadow-lg hover:from-yellow-300 hover:to-yellow-200 transition-all mb-2 mt-2 tracking-wide border-none active:scale-95"
          >
            <FaPlus className="inline-block mr-2" /> Add Exercise
          </button>
        )}

        <div className="flex flex-col gap-3 mt-8">
          <button
            onClick={startSession}
            className="w-full py-3 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-300 text-black font-bold text-base shadow-lg hover:from-yellow-300 hover:to-yellow-200 transition-all border-none active:scale-95"
            disabled={sessionStarted}
          >
            Start Session
          </button>
          <button
            onClick={confirmEndSession}
            className="w-full py-3 rounded-full bg-gradient-to-r from-gray-800 to-gray-900 text-yellow-400 font-bold text-base shadow-lg hover:from-gray-700 hover:to-gray-800 transition-all border-none active:scale-95"
            disabled={!sessionStarted}
          >
            End Session
          </button>
        </div>
      </div>

      {showEndSessionDialog && (
        <ConfirmDialog
          message="Are you sure you want to end the session?"
          onConfirm={endSession}
          onCancel={cancelEndSession}
        />
      )}

      {showSessionSummary && (
        <WorkoutSessionSummary
          sessionStartTime={sessionStartTime || new Date()}
          sessionEndTime={new Date()}
          totalDuration={timer}
          workoutName={planName || `${currentMuscleGroup} Workout`}
          muscleGroup={currentMuscleGroup}
          onSave={saveWorkoutSession}
          onCancel={cancelSessionSummary}
          loading={savingSession}
        />
      )}
      
      {showAddExerciseDialog && (
        <AddExerciseDialog
          onAdd={addExercise}
          onCancel={() => setShowAddExerciseDialog(false)}
        />
      )}

      <Footer 
        onProgressClick={() => navigate('/progress')}
        onLogoutClick={() => navigate('/')}
      />
    </div>
  );
};

export default WorkoutPage;