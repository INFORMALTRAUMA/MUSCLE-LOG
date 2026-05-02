import { useState, useEffect } from 'react';
import { FaClock } from 'react-icons/fa';

const SessionTimer = ({ startTime, onTick }) => {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds(prev => {
        const newSeconds = prev + 1;
        if (onTick) {
          onTick(newSeconds);
        }
        return newSeconds;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [onTick]);

  const formatTime = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    }
    return `${minutes}m ${secs}s`;
  };

  return (
    <div className="flex items-center justify-center gap-3 bg-dark-card p-4 rounded-xl mb-4 shadow-md">
      <FaClock className="text-primary text-xl" />
      <span className="text-white font-bold text-lg">
        Session: {formatTime(seconds)}
      </span>
    </div>
  );
};

export default SessionTimer;