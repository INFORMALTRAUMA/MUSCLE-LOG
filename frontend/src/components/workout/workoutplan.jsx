import { useState } from 'react';
import PropTypes from 'prop-types';
import ExercisePanel from './exercisepanel';
import WorkoutForm from './workoutform';
import SessionTimer from './sessiontimer';
import RecoveryTimer from './recoverytimer';
import ToggleSwitch from '../ui/toggleswitch';

const WorkoutPlan = ({ muscleGroup, lastTrained }) => {
  const [exercises, setExercises] = useState([]);
  const [editMode, setEditMode] = useState(false);

  const addExercise = (name) => {
    setExercises([...exercises, {
      id: Date.now(),
      name,
      sets: Array(5).fill().map((_, i) => ({
        setNumber: i + 1,
        reps: '',
        weight: ''
      }))
    }]);
  };

  const updateExercise = (id, updates) => {
    setExercises(exercises.map(ex => 
      ex.id === id ? { ...ex, ...updates } : ex
    ));
  };

  const deleteExercise = (id) => {
    setExercises(exercises.filter(ex => ex.id !== id));
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="text-3xl font-bold text-center text-white mb-2">
        {muscleGroup} Workout
      </h1>
      
      <RecoveryTimer lastTrained={lastTrained} />
      <SessionTimer />
      
      <div className="flex justify-center mb-4">
        <ToggleSwitch
          label="Edit Mode"
          checked={editMode}
          onChange={() => setEditMode(!editMode)}
        />
      </div>

      {editMode && <WorkoutForm onSubmit={addExercise} />}

      <div className="space-y-4">
        {exercises.length > 0 ? (
          exercises.map(exercise => (
            <ExercisePanel
              key={exercise.id}
              exercise={exercise}
              editMode={editMode}
              onNameChange={(newName) => updateExercise(exercise.id, { name: newName })}
              onSetsChange={(newSets) => updateExercise(exercise.id, { sets: newSets })}
              onDelete={() => deleteExercise(exercise.id)}
            />
          ))
        ) : (
          <p className="text-center text-gray-400 py-8">
            {editMode ? 'Add exercises to start your workout' : 'No exercises in this workout'}
          </p>
        )}
      </div>

      <button
        className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-md shadow-md mt-6 transition-colors"
        onClick={() => alert('Workout completed!')}
      >
        Complete Workout
      </button>
    </div>
  );
};

WorkoutPlan.propTypes = {
  muscleGroup: PropTypes.string.isRequired,
  lastTrained: PropTypes.string
};

export default WorkoutPlan;