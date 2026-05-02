import React from 'react';
import PropTypes from 'prop-types';
import { toLbs, toKg } from './MeasurementUtils';

const MeasurementProgressSummary = ({ progress, weightUnit, setWeightUnit }) => {
  if (!progress || !progress.hasProgress || !progress.weightChange) return null;
  return (
    <div className="bg-secondary p-6 rounded-2xl shadow-2xl border border-gray-800 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-white">Progress Summary</h2>
        <button
          onClick={() => setWeightUnit(weightUnit === 'lbs' ? 'kg' : 'lbs')}
          className="ml-2 px-2 py-0.5 text-xs rounded bg-gray-700 hover:bg-blue-600 transition-colors text-white"
          title={`Show in ${weightUnit === 'lbs' ? 'kg' : 'lbs'}`}
        >
          {weightUnit === 'lbs' ? 'kg' : 'lbs'}
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <h3 className="text-gray-400 mb-2">Weight Change</h3>
          <div className={`text-2xl font-bold ${
            progress.weightChange.direction === 'loss' ? 'text-green-400' : 
            progress.weightChange.direction === 'gain' ? 'text-red-400' : 'text-gray-400'
          }`}>
            {progress.weightChange.value > 0 ? '+' : ''}
            {weightUnit === 'lbs'
              ? `${toLbs(progress.weightChange.value)} lbs`
              : `${toKg(progress.weightChange.value)} kg`}
            <span className="text-sm ml-2">
              ({progress.weightChange.percent}%)
            </span>
          </div>
        </div>
        <div>
          <h3 className="text-gray-400 mb-2">Time Span</h3>
          <div className="text-2xl font-bold text-white">{progress.timeSpan?.days || 0} days</div>
        </div>
        <div>
          <h3 className="text-gray-400 mb-2">Total Measurements</h3>
          <div className="text-2xl font-bold text-white">{progress.totalMeasurements}</div>
        </div>
      </div>
    </div>
  );
};

MeasurementProgressSummary.propTypes = {
  progress: PropTypes.object,
  weightUnit: PropTypes.string.isRequired,
  setWeightUnit: PropTypes.func.isRequired,
};

export default MeasurementProgressSummary; 