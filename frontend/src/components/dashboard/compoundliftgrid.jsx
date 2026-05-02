import React from 'react';
import PropTypes from 'prop-types';
import CompoundLiftCard from './compoundliftcard';
import AddCompoundLiftForm from './addcompoundliftform';

const CompoundLiftGrid = ({ lifts, editMode, onDeleteLift, onLiftClick, onAddLift, loading, error }) => {
  return (
    <div className="w-full max-w-2xl sm:max-w-3xl md:max-w-4xl mx-auto p-2 sm:p-4 bg-gray-950 rounded-xl shadow-md border border-gray-800">
      {editMode && (
        <AddCompoundLiftForm onAddLift={onAddLift} />
      )}
      {loading ? (
        <div className="w-full flex justify-center items-center py-8">
          <div className="loader border-4 border-yellow-400 border-t-transparent rounded-full w-10 h-10 animate-spin" />
          <span className="ml-3 text-yellow-300 font-semibold">Loading lifts...</span>
        </div>
      ) : error ? (
        <div className="w-full text-center text-red-400 py-6 font-semibold">{error}</div>
      ) : lifts.length === 0 ? (
        <div className="w-full text-center text-gray-400 py-6">No compound lifts found.</div>
      ) : (
        <section
          className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 w-full my-4"
          aria-label="Compound lifts"
        >
          {lifts.map((lift) => (
            <CompoundLiftCard
              key={lift._id || lift.name}
              name={lift.name}
              editMode={editMode}
              onDelete={() => onDeleteLift(lift._id)}
              onClick={() => onLiftClick(lift)}
            />
          ))}
        </section>
      )}
    </div>
  );
};

CompoundLiftGrid.propTypes = {
  lifts: PropTypes.arrayOf(PropTypes.object).isRequired,
  editMode: PropTypes.bool.isRequired,
  onDeleteLift: PropTypes.func.isRequired,
  onLiftClick: PropTypes.func.isRequired,
  onAddLift: PropTypes.func,
  loading: PropTypes.bool,
  error: PropTypes.string,
};

export default CompoundLiftGrid;
