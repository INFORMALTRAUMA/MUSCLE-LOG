import PropTypes from 'prop-types';

const TimerBadge = ({ seconds }) => {
  const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;
    return `${minutes}m ${remainingSeconds.toString().padStart(2, '0')}s`;
  };

  return (
    <div className="inline-flex items-center gap-2 px-3 py-2 bg-primary bg-opacity-20 border border-white/30 rounded-full text-sm font-semibold text-white shadow-md">
      <span className="text-lg">⏱️</span>
      <span>{formatTime(seconds)}</span>
    </div>
  );
};

TimerBadge.propTypes = {
  seconds: PropTypes.number.isRequired
};

export default TimerBadge; 