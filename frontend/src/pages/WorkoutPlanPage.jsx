import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/ui/header';
import Footer from '../components/ui/footer';
import TimerBadge from '../components/workout/TimerBadge';
import EditToggle from '../components/workout/EditToggle';
import ExerciseCard from '../components/workout/ExerciseCard';
import AddExerciseModal from '../components/workout/AddExerciseModal';
import ConfirmDialog from '../components/ui/confirmdialog';
import api from '../api/axios';
import { toast } from 'react-hot-toast';
import WorkoutSessionSummary from '../components/workout/WorkoutSessionSummary';
import { FaPlus } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import backgroundVideo from '../assets/b3.mp4';
import BackgroundVideo from '../components/BackgroundVideo';

const WorkoutPlanPage = () => {
  const { planId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // State management
  const [exercises, setExercises] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [planName, setPlanName] = useState('');
  const [showAddExerciseModal, setShowAddExerciseModal] = useState(false);
  const [showConfirmEnd, setShowConfirmEnd] = useState(false);
  const [timer, setTimer] = useState(0);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showSessionSummary, setShowSessionSummary] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [savingSession, setSavingSession] = useState(false);
  const [globalNote, setGlobalNote] = useState('');
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [tempNote, setTempNote] = useState('');
  const noteTextareaRef = useRef(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showNoteSection, setShowNoteSection] = useState(false);

  const searchParams = new URLSearchParams(location.search);
  const muscleGroup = searchParams.get('lift') ? 'Compound Lifts' : (searchParams.get('muscle') || 'Workout');
  const liftName = searchParams.get('lift');

  // Timer effect
  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Start session (set start time if not already set)
  useEffect(() => {
    if (!sessionStartTime) {
      setSessionStartTime(new Date());
    }
    // eslint-disable-next-line
  }, []);

  // When loading a note from backend, only show note section if note exists
  useEffect(() => {
    if (tempNote && tempNote.trim() !== '') {
      setShowNoteSection(true);
    }
  }, []); // Only run on mount

  // Load workout data
  useEffect(() => {
    const fetchWorkoutData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        if (!planId) {
          // Start with empty workout
          setExercises([
            {
              id: Date.now(),
              name: 'New Exercise',
              sets: Array(5).fill(null).map((_, i) => ({ 
                setNumber: i + 1, 
                reps: '', 
                weight: '',
                previousReps: '',
                previousWeight: ''
              })),
              isNew: true,
            },
          ]);
          setPlanName(`${muscleGroup} Workout`);
          setIsEditMode(false);
          setLoading(false);
          return;
        }

        // Try to fetch the last workout for the plan
        try {
          const lastWorkoutRes = await api.get(`/workouts/last?planId=${encodeURIComponent(planId)}`);
          if (lastWorkoutRes.data) {
            const lastWorkout = lastWorkoutRes.data;
            setPlanName(lastWorkout.name);
            setTempNote(lastWorkout.note || ''); // Load note from last session
            setGlobalNote(lastWorkout.note || '');
            const newExercises = lastWorkout.exercises.map((ex) => ({
              id: ex._id || Math.random().toString(),
              name: ex.name,
              sets: ex.sets.map(set => ({ 
                ...set, 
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
          // Only log non-404 errors, as 404 is expected when no previous workouts exist
          if (err.response && err.response.status !== 404) {
            console.error('Error fetching last workout:', err);
            throw err;
          }
          // If 404, it means no last workout exists, so we'll load the plan template next.
          console.log('No previous workout for this plan. Loading plan template.');
        }

        // Load plan template
        const planResponse = await api.get(`/workout-plans/${planId}`);
        if (planResponse.data) {
          const plan = planResponse.data;
          setPlanName(plan.name);
          if (plan.exercises && plan.exercises.length > 0) {
            const planExercises = plan.exercises.map((ex) => ({
              id: ex._id || Math.random().toString(),
              name: ex.name,
              sets: Array(ex.sets?.length > 0 ? ex.sets.length : 5).fill(null).map((_, i) => ({ 
                setNumber: i + 1, 
                reps: '', 
                weight: '',
                previousReps: '',
                previousWeight: ''
              })),
              isNew: false
            }));
            setExercises(planExercises);
          } else {
            setExercises([
              {
                id: Date.now(),
                name: 'New Exercise',
                sets: Array(5).fill(null).map((_, i) => ({ 
                  setNumber: i + 1, 
                  reps: '', 
                  weight: '',
                  previousReps: '',
                  previousWeight: ''
                })),
                isNew: true,
              },
            ]);
            setIsEditMode(true);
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
  }, [planId, muscleGroup, user]);

  // Handlers
  const handleExerciseChange = (id, updatedExercise) => {
    setExercises(prevExercises =>
      prevExercises.map(ex => (ex.id === id ? updatedExercise : ex))
    );
  };

  const handleRemoveExercise = (id) => {
    setExercises(prevExercises => prevExercises.filter(ex => ex.id !== id));
  };

  const handleAddExercise = (name) => {
    const newExercise = {
      id: Date.now(),
      name: name,
      sets: Array(5).fill(null).map((_, i) => ({ 
        setNumber: i + 1, 
        reps: '', 
        weight: '',
        previousReps: '',
        previousWeight: ''
      })),
      isNew: true,
    };
    setExercises(prev => [...prev, newExercise]);
  };

  const handleEndSession = async () => {
    // Allow saving as long as there is at least one exercise
    if (exercises.length === 0) {
      toast.error('No exercises in this session. Workout not saved.');
      navigate('/dashboard');
      return;
    }
    // Show session summary modal
    setShowSessionSummary(true);
  };

  const saveWorkoutSession = async () => {
    const sessionEndTime = new Date();
    let updatedExercises = [...exercises];
    if (liftName) {
      try {
        const liftsRes = await api.get('/compound-lifts');
        const lifts = liftsRes.data;
        const normalize = str => str.toLowerCase().replace(/\s+/g, '');
        const currentLift = lifts.find(l => normalize(l.name) === normalize(liftName));
        if (currentLift) {
          // Set compoundLiftId on the main exercise (first one)
          updatedExercises = updatedExercises.map((ex, idx) => idx === 0 ? { ...ex, compoundLiftId: currentLift._id } : ex);
        }
      } catch (err) {
        // ignore, fallback to original exercises
      }
    }
    const workoutData = {
      name: planName || `${muscleGroup} Workout`,
      exercises: updatedExercises,
      muscleGroup: muscleGroup,
      duration: timer,
      planId: planId,
      note: tempNote, // Save note with workout
    };
    const historyData = {
      sessionStartTime: sessionStartTime || new Date(),
      sessionEndTime: sessionEndTime,
      totalDuration: timer,
      workoutName: workoutData.name,
      muscleGroup: muscleGroup,
      planId: planId,
      exercises: updatedExercises,
      note: tempNote, // Save note with workout history
    };
    try {
      setSavingSession(true);
      await api.post('/workout-history', historyData);
      await api.post('/workouts', workoutData);
      toast.success('Workout session saved to history!');
      setShowSessionSummary(false);
      navigate('/dashboard');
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

  const getTotalSetsDone = () => exercises.reduce((sum, ex) => sum + (ex.sets ? ex.sets.length : 0), 0);

  const handleNoteSave = () => {
    setGlobalNote(tempNote);
    setIsEditingNote(false);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#12182b]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#12182b] p-4">
        <div className="text-center">
          <p className="text-xl text-red-400 mb-4">{error}</p>
          <button 
            onClick={() => navigate('/dashboard')} 
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
          >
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
      <div className="relative z-20 pb-[env(safe-area-inset-bottom)]">
        <Header title="TrackEase" />
        <div className="w-full max-w-md mx-auto p-2 sm:p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-2 mb-4">
            <h1 className="text-2xl font-bold text-white uppercase tracking-wide">{planName}</h1>
            {planName.trim().toLowerCase() !== muscleGroup.trim().toLowerCase() && (
              <span className="text-gray-400 text-sm">{muscleGroup}</span>
            )}
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <TimerBadge seconds={timer} />
              <span className="bg-yellow-400 text-black px-3 py-1 rounded-full text-xs font-bold">Sets: {getTotalSetsDone()}</span>
              <span className="hidden sm:inline-block h-5 w-px bg-gray-700 mx-2"></span>
              <button
                onClick={() => setShowConfirmEnd(true)}
                className="text-yellow-400 font-bold text-base hover:underline hover:text-yellow-300 focus:outline-none bg-transparent border-none shadow-none p-0 ml-1 sm:ml-2"
                style={{ background: 'none', border: 'none', lineHeight: 1.5 }}
              >
                End Session
              </button>
            </div>
          </div>
          {/* Edit Mode Toggle - restored */}
          <div className="flex items-center gap-2 mb-2 relative">
            <EditToggle isEditMode={isEditMode} onToggle={() => setIsEditMode((prev) => !prev)} />
            <div className="relative flex items-center">
              <button
                className="flex flex-col justify-center items-center w-8 h-8 p-0 bg-transparent border-none focus:outline-none cursor-pointer"
                aria-label="More options"
                tabIndex={0}
                type="button"
                onClick={() => setShowMenu((prev) => !prev)}
              >
                <span className="block w-1 h-1 bg-gray-400 rounded-full mb-1"></span>
                <span className="block w-1 h-1 bg-gray-400 rounded-full mb-1"></span>
                <span className="block w-1 h-1 bg-gray-400 rounded-full"></span>
              </button>
              {showMenu && (
                <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 bg-gray-900 border border-gray-700 rounded shadow-lg z-30 px-3 py-2 flex flex-col min-w-[120px]">
                  <button
                    className="text-yellow-400 font-semibold text-sm hover:underline text-left bg-transparent border-none p-0 focus:outline-none"
                    onClick={() => {
                      setShowMenu(false);
                      setShowNoteSection(true);
                      setTimeout(() => noteTextareaRef.current?.focus(), 100);
                    }}
                  >
                    Add Note
                  </button>
                </div>
              )}
            </div>
          </div>
          {/* Global Note Section - only show if showNoteSection is true */}
          {showNoteSection && (
            <div className="mt-4 p-4 bg-gray-900 rounded-2xl border-2 border-yellow-400 shadow-xl w-full">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-yellow-400 text-xl font-bold">📝</span>
                <span className="text-white text-lg font-bold">Workout Note</span>
                {isEditMode && (
                  <button
                    className="ml-auto text-red-400 hover:text-red-600 p-1 rounded-full focus:outline-none"
                    title="Delete Note"
                    onClick={() => {
                      setTempNote('');
                      setShowNoteSection(false);
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                )}
              </div>
              <textarea
                ref={noteTextareaRef}
                value={tempNote}
                onChange={e => setTempNote(e.target.value)}
                onBlur={handleNoteSave}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleNoteSave(); } }}
                className="bg-black border-2 border-yellow-400 rounded-lg px-3 py-2 text-white text-base min-h-[64px] w-full"
                placeholder="Enter a note for this workout..."
                autoFocus={false}
              />
            </div>
          )}
          {/* Exercises Table (only after session starts) */}
          <div className="space-y-4">
            {exercises.length > 0 ? (
              exercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  isEditMode={isEditMode}
                  onExerciseChange={handleExerciseChange}
                  onRemoveExercise={handleRemoveExercise}
                />
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-400">
                  {isEditMode ? 'Add exercises to start your workout' : 'No exercises in this workout'}
                </p>
              </div>
            )}
          </div>

          {/* Add Exercise Button */}
          {isEditMode && (
            <button
              onClick={() => setShowAddExerciseModal(true)}
              className="w-full py-3 rounded-full bg-yellow-400 text-black font-bold text-base shadow hover:bg-yellow-300 transition-all mb-2 mt-2 tracking-wide border border-yellow-300 active:scale-95"
            >
              <FaPlus className="inline-block mr-2" /> Add Exercise
            </button>
          )}
        </div>

      </div>

      {/* Add Exercise Modal */}
      <AddExerciseModal
        isOpen={showAddExerciseModal}
        onClose={() => setShowAddExerciseModal(false)}
        onAddExercise={handleAddExercise}
      />

      {/* Confirmation Dialog for Ending Session */}
      <ConfirmDialog
        isOpen={showConfirmEnd}
        title="End Workout Session"
        message="Are you sure you want to end this workout session? All completed exercises will be saved."
        onConfirm={() => { setShowConfirmEnd(false); handleEndSession(); }}
        onCancel={() => setShowConfirmEnd(false)}
        confirmText="End Session"
        cancelText="Continue Workout"
      />

      {/* Session Summary Modal */}
      {showSessionSummary && (
        <WorkoutSessionSummary
          sessionStartTime={sessionStartTime || new Date()}
          sessionEndTime={new Date()}
          totalDuration={timer}
          workoutName={planName || `${muscleGroup} Workout`}
          muscleGroup={muscleGroup}
          totalSetsDone={getTotalSetsDone()}
          onSave={saveWorkoutSession}
          onCancel={cancelSessionSummary}
          loading={savingSession}
        />
      )}
    </div>
  );
};

export default WorkoutPlanPage; 