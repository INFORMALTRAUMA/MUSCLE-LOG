import PropTypes from 'prop-types';
import { FaDumbbell, FaFire, FaChartLine } from 'react-icons/fa';

const ProgressStats = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="bg-dark-card p-4 rounded-lg flex items-center gap-4">
        <div className="bg-primary bg-opacity-20 p-3 rounded-full">
          <FaDumbbell className="text-primary text-xl" />
        </div>
        <div>
          <p className="text-gray-400 text-sm">Total Workouts</p>
          <p className="text-white text-2xl font-bold">{stats.totalWorkouts}</p>
        </div>
      </div>

      <div className="bg-dark-card p-4 rounded-lg flex items-center gap-4">
        <div className="bg-green-500 bg-opacity-20 p-3 rounded-full">
          <FaFire className="text-green-500 text-xl" />
        </div>
        <div>
          <p className="text-gray-400 text-sm">Current Streak</p>
          <p className="text-white text-2xl font-bold">{stats.currentStreak} days</p>
        </div>
      </div>

      <div className="bg-dark-card p-4 rounded-lg flex items-center gap-4">
        <div className="bg-purple-500 bg-opacity-20 p-3 rounded-full">
          <FaChartLine className="text-purple-500 text-xl" />
        </div>
        <div>
          <p className="text-gray-400 text-sm">Personal Records</p>
          <p className="text-white text-2xl font-bold">{stats.personalRecords}</p>
        </div>
      </div>
    </div>
  );
};

ProgressStats.propTypes = {
  stats: PropTypes.shape({
    totalWorkouts: PropTypes.number.isRequired,
    currentStreak: PropTypes.number.isRequired,
    personalRecords: PropTypes.number.isRequired
  }).isRequired
};

export default ProgressStats;