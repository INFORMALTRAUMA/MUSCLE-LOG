import React from 'react';
import PropTypes from 'prop-types';
import MuscleCard from './musclecard';
import AddMuscleForm from './addmuscleform';

const MuscleGrid = ({ initialMuscles, onMuscleClick, editMode, onDeleteMuscle, onAddMuscle }) => {
  // For demo, assign random status/recovery/sessions (replace with real data in production)
  const getStatus = (name) => (name.length % 2 === 0 ? 'Ready' : 'Recovering');
  const getRecovery = (name) => (name.length % 2 === 0 ? '0h left' : '12h left');
  const getSessions = (name) => (name.length % 2 === 0 ? 3 : 2);

  return (
    <div className="w-full max-w-2xl sm:max-w-3xl md:max-w-4xl mx-auto p-2 sm:p-4 bg-gray-950 rounded-xl shadow-md border border-gray-800">
      {editMode && (
        <div data-tour="add-muscle">
          <AddMuscleForm 
            visible={editMode} 
            onAddMuscle={onAddMuscle} 
          />
        </div>
      )}
      {(!initialMuscles || initialMuscles.length === 0) ? (
        <div className="text-center text-gray-400 my-8">
          <p className="text-lg">No muscles found.</p>
          <p className="text-sm">Add a muscle group using the <span className='font-semibold text-yellow-400'>Edit Mode</span> option above.</p>
        </div>
      ) : (
        <section 
          className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 w-full my-4"
          aria-label="Muscle groups"
        >
          {initialMuscles.map((muscle) => (
            <MuscleCard
              key={muscle._id}
              name={muscle.name}
              status={getStatus(muscle.name)}
              recovery={getRecovery(muscle.name)}
              sessions={getSessions(muscle.name)}
              editMode={editMode}
              onDelete={() => onDeleteMuscle(muscle)}
              onClick={() => onMuscleClick(muscle.name)}
            />
          ))}
        </section>
      )}
    </div>
  );
};

MuscleGrid.propTypes = {
  initialMuscles: PropTypes.arrayOf(PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
  })),
  onMuscleClick: PropTypes.func.isRequired,
  editMode: PropTypes.bool.isRequired,
  onDeleteMuscle: PropTypes.func.isRequired,
  onAddMuscle: PropTypes.func,
};

export default MuscleGrid;