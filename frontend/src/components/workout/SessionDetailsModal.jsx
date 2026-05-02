import { FaTimes } from 'react-icons/fa';

const formatTime = (totalSeconds) => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }
  return `${minutes}m ${seconds}s`;
};

const formatDate = (date) => new Date(date).toLocaleDateString();
const formatTimeOnly = (date) => new Date(date).toLocaleTimeString();

const SessionDetailsModal = ({ session, onClose }) => {
  if (!session) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 px-2 sm:px-4">
      <div className="relative bg-[#1e293b] rounded-2xl w-full max-w-md sm:max-w-2xl p-4 sm:p-8 shadow-xl border border-[#4a43f9] max-h-[90vh] overflow-y-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
        <button
          onClick={onClose}
          className="sticky top-4 right-4 float-right z-10 bg-slate-800/70 hover:bg-slate-700 text-slate-300 hover:text-red-400 rounded-full p-2 shadow focus:outline-none focus:ring-2 focus:ring-slate-400"
          title="Close"
          style={{ position: 'absolute', top: 16, right: 16 }}
        >
          <FaTimes size={22} />
        </button>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Session Details</h2>
        </div>
        <div className="space-y-4 mb-6">
          {/* Session Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 bg-[#0f172a] rounded-lg">
              <p className="text-gray-400 text-sm">Session Date</p>
              <p className="text-white font-semibold">{formatDate(session.sessionDate)}</p>
            </div>
            <div className="p-3 bg-[#0f172a] rounded-lg">
              <p className="text-gray-400 text-sm">Duration</p>
              <p className="text-white font-semibold">{formatTime(session.totalDuration)}</p>
            </div>
            <div className="p-3 bg-[#0f172a] rounded-lg">
              <p className="text-gray-400 text-sm">Start Time</p>
              <p className="text-white font-semibold">{formatTimeOnly(session.sessionStartTime)}</p>
            </div>
            <div className="p-3 bg-[#0f172a] rounded-lg">
              <p className="text-gray-400 text-sm">End Time</p>
              <p className="text-white font-semibold">{formatTimeOnly(session.sessionEndTime)}</p>
            </div>
          </div>
          {/* Workout Details */}
          <div className="p-3 bg-[#0f172a] rounded-lg">
            <p className="text-gray-400 text-sm mb-1">Workout</p>
            <p className="text-white font-semibold">{session.workoutName}</p>
            <p className="text-gray-300 text-sm">{session.muscleGroup}</p>
          </div>
          {/* Exercises */}
          {session.exercises && session.exercises.length > 0 && (
            <div className="p-3 bg-[#0f172a] rounded-lg">
              <p className="text-gray-400 text-sm mb-3">Exercises</p>
              <div className="space-y-3">
                {session.exercises.map((exercise, index) => (
                  <div key={index} className="border-l-2 border-[#4a43f9] pl-3">
                    <p className="text-white font-semibold">{exercise.name}</p>
                    {exercise.sets && exercise.sets.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {exercise.sets.map((set, setIndex) => (
                          <div key={setIndex} className="text-gray-300 text-sm">
                            Set {set.setNumber}: {set.reps} reps @ {set.weight} lbs
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="flex justify-center">
          <button
            onClick={onClose}
            className="bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-6 rounded-md transition-colors text-base min-w-[120px]"
          >
            Back to History
          </button>
        </div>
      </div>
    </div>
  );
};

export default SessionDetailsModal; 