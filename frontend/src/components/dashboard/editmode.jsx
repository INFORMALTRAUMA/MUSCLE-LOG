import React from 'react';
import PropTypes from 'prop-types';

const EditMode = ({ editMode, setEditMode }) => {
  return (
    <label className="flex items-center gap-2 select-none cursor-pointer justify-center mt-4">
      <span className="font-semibold text-base text-white">Edit Mode</span>
      <div className="relative w-10 h-5 flex-shrink-0">
        <input
          type="checkbox"
          id="editModeToggle"
          checked={editMode}
          onChange={(e) => setEditMode(e.target.checked)}
          className="sr-only"
          aria-checked={editMode}
        />
        <span className={`absolute inset-0 rounded-full transition-colors ${editMode ? 'bg-[#5c54ff]' : 'bg-[#4a43f9]'}`}></span>
        <span 
          className={`absolute h-4 w-4 bg-white rounded-full transition-transform ${editMode ? 'translate-x-5' : 'translate-x-0.5'} top-0.5`}
        ></span>
      </div>
    </label>
  );
};

EditMode.propTypes = {
  editMode: PropTypes.bool.isRequired,
  setEditMode: PropTypes.func.isRequired,
};

export default EditMode;