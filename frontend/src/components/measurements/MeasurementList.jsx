import React from 'react';
import { FaCamera, FaEdit, FaHistory } from 'react-icons/fa';
import PropTypes from 'prop-types';
import { formatDate, formatWeight, formatMeasurement } from './MeasurementUtils';

const MeasurementList = ({ measurements, latestMeasurement, onShowProgressPictures, onEdit, onSelect }) => {
  return (
    <>
      {/* Latest Measurement Card */}
      {latestMeasurement && (
        <div className="bg-secondary rounded-2xl shadow-2xl border border-gray-800 p-3 sm:p-4 md:p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-2 sm:gap-0">
            <h2 className="text-lg sm:text-xl font-bold text-white">Latest Measurement</h2>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <button
                onClick={onShowProgressPictures}
                className="px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded text-xs sm:text-sm flex items-center gap-1 text-white w-full sm:w-auto justify-center"
              >
                <FaCamera /> Progress Pics
              </button>
              <button
                onClick={() => onEdit(latestMeasurement)}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs sm:text-sm flex items-center gap-1 text-white w-full sm:w-auto justify-center"
              >
                <FaEdit /> Edit
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            <div>
              <span className="text-gray-400 text-xs sm:text-sm">Weight</span>
              <div className="text-base sm:text-lg font-semibold">
                {formatWeight(latestMeasurement.weight, latestMeasurement.unitSystem)}
              </div>
            </div>
            <div>
              <span className="text-gray-400 text-xs sm:text-sm">Chest</span>
              <div className="text-base sm:text-lg font-semibold">
                {formatMeasurement(latestMeasurement.chest, latestMeasurement.unitSystem)}
              </div>
            </div>
            <div>
              <span className="text-gray-400 text-xs sm:text-sm">Waist</span>
              <div className="text-base sm:text-lg font-semibold">
                {formatMeasurement(latestMeasurement.waist, latestMeasurement.unitSystem)}
              </div>
            </div>
          </div>
          <div className="mt-3 text-xs sm:text-sm text-gray-400">
            {formatDate(latestMeasurement.measurementDate)}
          </div>
        </div>
      )}

      {/* Measurement History */}
      <div className="bg-secondary rounded-2xl shadow-2xl border border-gray-800 p-6">
        <h2 className="text-xl font-bold mb-4 text-white">Measurement History</h2>
        {measurements.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p>No measurements yet. Add your first measurement to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {measurements.map((measurement) => (
              <div key={measurement.id} className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-2 sm:p-3 bg-[#0f172a] rounded-lg gap-2 sm:gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 w-full">
                  <div className="flex flex-row sm:flex-col items-center sm:items-start gap-2 sm:gap-0 w-full">
                    <div className="font-semibold text-base sm:text-lg">
                      {formatWeight(measurement.weight, measurement.unitSystem)}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-400">
                      {formatDate(measurement.measurementDate)}
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row text-xs sm:text-sm text-gray-400 w-full">
                    <span>Chest: {formatMeasurement(measurement.chest, measurement.unitSystem)}</span>
                    <span className="hidden sm:inline mx-2">|</span>
                    <span>Waist: {formatMeasurement(measurement.waist, measurement.unitSystem)}</span>
                  </div>
                </div>
                <div className="flex flex-row sm:flex-col gap-2 sm:gap-2 mt-2 sm:mt-0 self-end sm:self-center">
                  <button
                    onClick={() => onSelect(measurement)}
                    className="p-2 text-blue-400 hover:text-blue-300"
                    title="View Details"
                  >
                    <FaHistory />
                  </button>
                  <button
                    onClick={() => onEdit(measurement)}
                    className="p-2 text-yellow-400 hover:text-yellow-300"
                    title="Edit"
                  >
                    <FaEdit />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

MeasurementList.propTypes = {
  measurements: PropTypes.array.isRequired,
  latestMeasurement: PropTypes.object,
  onShowProgressPictures: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onSelect: PropTypes.func.isRequired,
};

export default MeasurementList; 