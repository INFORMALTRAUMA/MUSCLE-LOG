import { useState } from 'react';
import { FaCalendar, FaClock, FaPlay, FaStop, FaSave, FaTimes, FaDumbbell } from 'react-icons/fa';

const WorkoutSessionSummary = ({ 
  sessionStartTime, 
  sessionEndTime, 
  totalDuration, 
  workoutName, 
  muscleGroup,
  totalSetsDone,
  onSave, 
  onCancel,
  loading = false 
}) => {
  const formatTime = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    }
    return `${minutes}m ${seconds}s`;
  };

  const formatDateTime = (date) => {
    return new Date(date).toLocaleString();
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  const formatTimeOnly = (date) => {
    return new Date(date).toLocaleTimeString();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 px-2 sm:px-4">
      <div className="relative bg-black rounded-3xl w-full max-w-md p-4 sm:p-8 shadow-2xl border-4 border-yellow-400 max-h-[90vh] overflow-y-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
        {/* Yellow accent bar */}
        <div className="absolute top-0 left-0 w-full h-2 bg-yellow-400 rounded-t-2xl" />
        <div className="text-center mb-8 mt-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white uppercase mb-3 tracking-wide">Workout Session Complete!</h2>
          <p className="text-gray-300 text-base sm:text-lg">Review your session details below</p>
        </div>

        <div className="space-y-6 mb-8">
          {/* Session Date */}
          <div className="flex items-center gap-4 p-4 bg-[#181818] rounded-2xl">
            <FaCalendar className="text-yellow-400 text-2xl" />
            <div>
              <p className="text-gray-400 text-xs uppercase font-bold">Session Date</p>
              <p className="text-white font-extrabold text-lg">{formatDate(sessionEndTime)}</p>
            </div>
          </div>

          {/* Start Time */}
          <div className="flex items-center gap-4 p-4 bg-[#181818] rounded-2xl">
            <FaPlay className="text-green-400 text-2xl" />
            <div>
              <p className="text-gray-400 text-xs uppercase font-bold">Session Start</p>
              <p className="text-white font-extrabold text-lg">{formatTimeOnly(sessionStartTime)}</p>
            </div>
          </div>

          {/* End Time */}
          <div className="flex items-center gap-4 p-4 bg-[#181818] rounded-2xl">
            <FaStop className="text-red-400 text-2xl" />
            <div>
              <p className="text-gray-400 text-xs uppercase font-bold">Session End</p>
              <p className="text-white font-extrabold text-lg">{formatTimeOnly(sessionEndTime)}</p>
            </div>
          </div>

          {/* Total Duration */}
          <div className="flex items-center gap-4 p-4 bg-[#181818] rounded-2xl">
            <FaClock className="text-yellow-400 text-2xl" />
            <div>
              <p className="text-gray-400 text-xs uppercase font-bold">Total Duration</p>
              <p className="text-white font-extrabold text-lg">{formatTime(totalDuration)}</p>
            </div>
          </div>

          {/* Total Sets Done */}
          <div className="flex items-center gap-4 p-4 bg-[#181818] rounded-2xl">
            <FaDumbbell className="text-yellow-400 text-2xl" />
            <div>
              <p className="text-gray-400 text-xs uppercase font-bold">Total Sets Done</p>
              <p className="text-white font-extrabold text-lg">{totalSetsDone}</p>
            </div>
          </div>

          {/* Workout Details */}
          <div className="p-4 bg-[#181818] rounded-2xl">
            <p className="text-gray-400 text-xs uppercase font-bold mb-1">Workout</p>
            <p className="text-white font-extrabold text-lg">{workoutName}</p>
            <p className="text-gray-300 text-base">{muscleGroup}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-4 pb-[env(safe-area-inset-bottom)]">
          <button
            onClick={onSave}
            disabled={loading}
            className="bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold py-4 px-8 rounded-2xl focus:outline-none focus:ring-2 focus:ring-yellow-400 w-full sm:w-auto transition-all flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed shadow-xl text-lg active:scale-95"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-black"></div>
                Saving...
              </>
            ) : (
              <>
                <FaSave />
                Save Session
              </>
            )}
          </button>
          <button
            onClick={onCancel}
            disabled={loading}
            className="bg-[#232323] hover:bg-gray-700 text-white font-extrabold py-4 px-8 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-700 w-full sm:w-auto transition-all flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed shadow-xl text-lg active:scale-95"
          >
            <FaTimes />
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkoutSessionSummary; 