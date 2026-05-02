import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { FaHeartbeat } from 'react-icons/fa';

const RecoveryTimer = ({ lastTrained, muscleGroup, recoveryTime: propRecoveryTime, compact = false }) => {
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [recoveryTime, setRecoveryTime] = useState(0);

  // Define recovery times for different muscle groups (in hours)
  const muscleRecoveryTimes = {
    'Biceps': 48,
    'Triceps': 48,
    'Deltoids': 48,
    'Quadriceps': 72,
    'Hamstrings': 72,
    'Glutes': 72,
    'Pectorals': 72,
    'Latissimus Dorsi': 72,
    'Trapezius': 48,
    'Calves': 48,
    'Forearms': 48,
    'Abdominals': 48,
    'Obliques': 48,
    'Rhomboids': 48,
    'Serratus Anterior': 48,
    'Default': 48
  };

  useEffect(() => {
    if (!lastTrained || !muscleGroup) return;

    // Use propRecoveryTime if provided, else use map
    const recoveryHours = propRecoveryTime || muscleRecoveryTimes[muscleGroup] || muscleRecoveryTimes.Default;
    setRecoveryTime(recoveryHours * 3600); // Convert hours to seconds

    const interval = setInterval(() => {
      const now = new Date();
      const diff = now - new Date(lastTrained);
      setTimeElapsed(Math.floor(diff / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [lastTrained, muscleGroup, propRecoveryTime]);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!lastTrained || !muscleGroup) {
    return null;
  }

  const isRecovered = timeElapsed >= recoveryTime;
  const recoveryHours = propRecoveryTime || muscleRecoveryTimes[muscleGroup] || muscleRecoveryTimes.Default;

  if (compact) {
    return (
      <span className={`font-mono font-bold ${isRecovered ? 'text-green-400' : 'text-white'}`}>{formatTime(timeElapsed)}
        <span className="ml-2 text-xs text-gray-400">{isRecovered ? 'Ready' : `/${recoveryHours}h`}</span>
      </span>
    );
  }

  return (
    <div className="flex flex-col items-center mb-6 bg-black/80 p-6 rounded-2xl shadow-xl border border-gray-800 w-full max-w-xs mx-auto">
      <div className="flex items-center gap-3 text-yellow-400 mb-3">
        <FaHeartbeat className="text-3xl" />
        <h2 className="text-lg font-bold text-white uppercase tracking-wide">Recovery Time</h2>
      </div>
      <div className={`text-4xl font-mono font-extrabold ${isRecovered ? 'text-green-400 drop-shadow-[0_0_8px_#22c55e]' : 'text-white'} transition-all duration-300`}
        >
        {formatTime(timeElapsed)}
      </div>
      {isRecovered ? (
        <div className="text-green-400 mt-3 font-semibold text-base tracking-wide animate-pulse">
          Ready to train!
        </div>
      ) : (
        <div className="text-sm text-gray-300 mt-3">
          {muscleGroup.toUpperCase()} needs {recoveryHours} hours to recover
        </div>
      )}
    </div>
  );
};

RecoveryTimer.propTypes = {
  lastTrained: PropTypes.string,
  muscleGroup: PropTypes.string,
  recoveryTime: PropTypes.number,
  compact: PropTypes.bool
};

export default RecoveryTimer;