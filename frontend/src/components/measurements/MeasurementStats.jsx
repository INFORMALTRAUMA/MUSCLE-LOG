import React from 'react';
import PropTypes from 'prop-types';
import { FaWeight, FaRuler, FaChartLine, FaHistory } from 'react-icons/fa';
import { getBMICategory, getBodyFatCategory, formatWeight, toLbs, toKg } from './MeasurementUtils';

const MeasurementStats = ({ stats, weightUnit, bmi, bmiCategory, height, setEditingHeight, editingHeight, handleHeightSubmit, gender, setEditingGender, editingGender, handleGenderSubmit, bodyFat, bodyFatCategory, showToggle = false }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      {/* Current Weight */}
      <div className="bg-secondary p-4 rounded-2xl shadow-2xl border border-gray-800 flex flex-col items-center">
        <div className="flex items-center gap-2 mb-2">
          <FaWeight className="text-blue-400" />
          <span className="text-gray-400">Current Weight</span>
          {showToggle && (
            <button
              onClick={() => setWeightUnit(weightUnit === 'lbs' ? 'kg' : 'lbs')}
              className="ml-2 px-2 py-0.5 text-xs rounded bg-gray-700 hover:bg-blue-600 transition-colors"
              title={`Show in ${weightUnit === 'lbs' ? 'kg' : 'lbs'}`}
            >
              {weightUnit === 'lbs' ? 'kg' : 'lbs'}
            </button>
          )}
        </div>
        <div className="text-2xl font-bold">
          {stats?.weightStats?.current != null ? `${stats.weightStats.current} ${weightUnit}` : '--'}
        </div>
      </div>
      {/* Total Measurements */}
      <div className="bg-secondary p-4 rounded-2xl shadow-2xl border border-gray-800 flex flex-col items-center">
        <div className="flex items-center gap-2 mb-2">
          <FaRuler className="text-green-400" />
          <span className="text-gray-400">Total Measurements</span>
        </div>
        <div className="text-2xl font-bold">{stats?.totalMeasurements}</div>
      </div>
      {/* Average Weight */}
      <div className="bg-secondary p-4 rounded-2xl shadow-2xl border border-gray-800 flex flex-col items-center">
        <div className="flex items-center gap-2 mb-2">
          <FaChartLine className="text-purple-400" />
          <span className="text-gray-400">Average Weight</span>
          {showToggle && (
            <button
              onClick={() => setWeightUnit(weightUnit === 'lbs' ? 'kg' : 'lbs')}
              className="ml-2 px-2 py-0.5 text-xs rounded bg-gray-700 hover:bg-blue-600 transition-colors"
              title={`Show in ${weightUnit === 'lbs' ? 'kg' : 'lbs'}`}
            >
              {weightUnit === 'lbs' ? 'kg' : 'lbs'}
            </button>
          )}
        </div>
        <div className="text-2xl font-bold">
          {stats?.weightStats?.average != null ? `${stats.weightStats.average} ${weightUnit}` : '--'}
        </div>
      </div>
      {/* Days Between */}
      <div className="bg-secondary p-4 rounded-2xl shadow-2xl border border-gray-800 flex flex-col items-center">
        <div className="flex items-center gap-2 mb-2">
          <FaHistory className="text-yellow-400" />
          <span className="text-gray-400">Days Between</span>
        </div>
        <div className="text-2xl font-bold">{stats?.measurementFrequency?.averageDaysBetween || 0}</div>
      </div>
      {/* BMI Card */}
      <div className="col-span-1 md:col-span-2 bg-secondary p-4 rounded-2xl shadow-2xl border border-gray-800 flex flex-col items-center mt-4">
        <span className="text-blue-400 font-bold">BMI</span>
        <button
          className="text-xs text-gray-400 underline hover:text-blue-400"
          onClick={() => setEditingHeight(true)}
        >
          {height ? 'Edit Height' : 'Set Height'}
        </button>
        {editingHeight ? (
          <form onSubmit={handleHeightSubmit} className="flex flex-col items-center gap-2 mt-2">
            <input
              type="number"
              min="50"
              max="250"
              value={height}
              onChange={e => handleHeightSubmit(e, true)}
              className="w-24 px-2 py-1 rounded bg-[#0f172a] border border-gray-600 text-white text-center"
              placeholder="cm"
              required
            />
            <button
              type="submit"
              className="px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded text-white text-xs"
            >
              Save
            </button>
          </form>
        ) : (
          <>
            <div className="text-2xl font-bold text-white mt-2">{bmi ? bmi : '--'}</div>
            <div className="text-sm text-gray-400">{bmiCategory ? bmiCategory : 'Set height to see BMI'}</div>
            <div className="text-xs text-gray-500 mt-1">Height: {height ? `${height} cm` : '--'}</div>
          </>
        )}
      </div>
      {/* Body Fat Card */}
      <div className="col-span-1 md:col-span-2 bg-secondary p-4 rounded-2xl shadow-2xl border border-gray-800 flex flex-col items-center mt-4">
        <span className="text-pink-400 font-bold">Body Fat %</span>
        <button
          className="text-xs text-gray-400 underline hover:text-pink-400"
          onClick={() => setEditingGender(true)}
        >
          {gender ? 'Edit Gender' : 'Set Gender'}
        </button>
        {editingGender ? (
          <form onSubmit={handleGenderSubmit} className="flex flex-col items-center gap-2 mt-2">
            <select
              value={gender}
              onChange={e => handleGenderSubmit(e, true)}
              className="w-24 px-2 py-1 rounded bg-[#0f172a] border border-gray-600 text-white text-center"
              required
            >
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            <button
              type="submit"
              className="px-2 py-1 bg-pink-600 hover:bg-pink-700 rounded text-white text-xs"
            >
              Save
            </button>
          </form>
        ) : (
          <>
            <div className="text-2xl font-bold text-white mt-2">{bodyFat ? bodyFat.toFixed(1) : '--'}%</div>
            <div className="text-sm text-gray-400">{bodyFatCategory ? bodyFatCategory : 'Set gender and required measurements'}</div>
            <div className="text-xs text-gray-500 mt-1">Gender: {gender ? gender.charAt(0).toUpperCase() + gender.slice(1) : '--'}</div>
          </>
        )}
      </div>
    </div>
  );
};

MeasurementStats.propTypes = {
  stats: PropTypes.object,
  weightUnit: PropTypes.string.isRequired,
  setWeightUnit: PropTypes.func.isRequired,
  bmi: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  bmiCategory: PropTypes.string,
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  setEditingHeight: PropTypes.func.isRequired,
  editingHeight: PropTypes.bool.isRequired,
  handleHeightSubmit: PropTypes.func.isRequired,
  gender: PropTypes.string,
  setEditingGender: PropTypes.func.isRequired,
  editingGender: PropTypes.bool.isRequired,
  handleGenderSubmit: PropTypes.func.isRequired,
  bodyFat: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  bodyFatCategory: PropTypes.string,
  showToggle: PropTypes.bool,
};

export default MeasurementStats; 