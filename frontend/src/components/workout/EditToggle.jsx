import PropTypes from 'prop-types';

const EditToggle = ({ isEditMode, onToggle }) => {
  return (
    <div className="bg-[#1e293b] p-5 rounded-xl flex items-center justify-between border border-gray-700 shadow-md">
      <div>
        <h3 className="font-semibold text-white text-lg">Edit Mode</h3>
        <p className="text-base text-gray-400">
          {isEditMode ? 'Manage exercises and sets' : 'Enter workout data'}
        </p>
      </div>
      <button
        onClick={onToggle}
        className={`relative inline-flex items-center h-10 w-20 rounded-full transition-colors duration-200 focus:outline-none ${
          isEditMode ? 'bg-primary' : 'bg-gray-600'
        }`}
      >
        <span
          className={`absolute left-0 w-full flex items-center px-3 text-base font-bold text-white ${
            isEditMode ? 'justify-start' : 'justify-end'
          }`}
        >
          {isEditMode ? 'ON' : 'OFF'}
        </span>
        <span
          className={`inline-block w-8 h-8 transform bg-white rounded-full transition-transform duration-200 ease-in-out shadow ${
            isEditMode ? 'translate-x-10' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
};

EditToggle.propTypes = {
  isEditMode: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
};

export default EditToggle; 