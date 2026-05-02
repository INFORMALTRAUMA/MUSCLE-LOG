import { useState, useEffect } from 'react';
import { FaTimes, FaCamera, FaChartLine, FaWeight, FaRuler, FaCalendar, FaStickyNote, FaArrowUp, FaArrowDown, FaMinus, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import BaseModal from './BaseModal';

const MeasurementDetailsModal = ({ measurement, onClose, isOpen }) => {
  const { user } = useAuth();
  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (measurement) {
      fetchComparisonData();
    }
  }, [measurement, user]);

  const fetchComparisonData = async () => {
    if (!measurement) return;
    
    try {
      setLoading(true);
      const response = await api.get(`/body-measurements/${measurement.id}/comparison`);
      setComparisonData(response.data);
    } catch (error) {
      console.error('Error fetching comparison data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatWeight = (weight, unitSystem = 'imperial') => {
    if (!weight) return '-';
    return unitSystem === 'metric' ? `${weight} kg` : `${weight} lbs`;
  };

  const formatMeasurement = (value, unitSystem = 'imperial') => {
    if (!value) return '-';
    return unitSystem === 'metric' ? `${value} cm` : `${value} in`;
  };

  const getChangeIcon = (change) => {
    if (!change || change === 0) return <FaMinus className="text-gray-400" />;
    return change > 0 ? <FaArrowUp className="text-red-400" /> : <FaArrowDown className="text-green-400" />;
  };

  const getChangeColor = (change) => {
    if (!change || change === 0) return 'text-gray-400';
    return change > 0 ? 'text-red-400' : 'text-green-400';
  };

  const formatChange = (change, unitSystem = 'imperial') => {
    if (!change) return '-';
    const sign = change > 0 ? '+' : '';
    const unit = unitSystem === 'metric' ? 'cm' : 'in';
    return `${sign}${change.toFixed(1)} ${unit}`;
  };

  const formatWeightChange = (change, unitSystem = 'imperial') => {
    if (!change) return '-';
    const sign = change > 0 ? '+' : '';
    const unit = unitSystem === 'metric' ? 'kg' : 'lbs';
    return `${sign}${change.toFixed(1)} ${unit}`;
  };

  if (!measurement) return null;

  return (
    <BaseModal isOpen={isOpen} onClose={onClose} title="Measurement Details" maxWidth="max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 sm:p-6 border-b border-gray-700 gap-2 sm:gap-0">
        <div>
          <h2 className="text-2xl font-bold text-white">Measurement Details</h2>
          <p className="text-gray-400">{formatDate(measurement.measurementDate)}</p>
          {comparisonData && (
            <p className="text-sm text-gray-500">
              Measurement {comparisonData.position.current} of {comparisonData.position.total}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {comparisonData && comparisonData.previousMeasurement && (
            <button
              onClick={() => {
                // Navigate to previous measurement
                // This would need to be handled by the parent component
              }}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
              title="Previous Measurement"
            >
              <FaChevronLeft className="text-gray-400" />
            </button>
          )}
          {comparisonData && comparisonData.nextMeasurement && (
            <button
              onClick={() => {
                // Navigate to next measurement
                // This would need to be handled by the parent component
              }}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
              title="Next Measurement"
            >
              <FaChevronRight className="text-gray-400" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <FaTimes className="text-gray-400 text-xl" />
          </button>
        </div>
      </div>

      <div className="p-2 sm:p-6">
        {/* Weight Section with Comparison */}
        <div className="bg-[#0f172a] p-3 sm:p-6 rounded-lg mb-6">
          <div className="flex items-center gap-2 mb-4">
            <FaWeight className="text-blue-400 text-xl" />
            <h3 className="text-xl font-bold text-white">Weight</h3>
          </div>
          <div className="text-3xl font-bold text-white mb-2">
            {formatWeight(measurement.weight, measurement.unitSystem)}
          </div>
          {/* Weight Changes */}
          {comparisonData && comparisonData.changesFromPrevious && (
            <div className="bg-[#1e293b] p-2 sm:p-4 rounded-lg">
              <h4 className="text-sm font-semibold text-gray-400 mb-2">Changes from Previous</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">Weight:</span>
                  <span className={`font-semibold ${getChangeColor(comparisonData.changesFromPrevious.weight.change)}`}>
                    {formatWeightChange(comparisonData.changesFromPrevious.weight.change, measurement.unitSystem)}
                  </span>
                  <span className="text-sm text-gray-500">
                    ({comparisonData.changesFromPrevious.weight.changePercent}%)
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Body Fat Percentage Section */}
        {measurement.bodyFatPercentage && (
          <div className="bg-[#0f172a] p-3 sm:p-6 rounded-lg mb-6">
            <div className="flex items-center gap-2 mb-4">
              <FaWeight className="text-pink-400 text-xl" />
              <h3 className="text-xl font-bold text-white">Body Fat Percentage</h3>
            </div>
            <div className="text-3xl font-bold text-white mb-2">
              {measurement.bodyFatPercentage.toFixed(1)}%
            </div>
            {/* Body Fat Changes */}
            {comparisonData && comparisonData.changesFromPrevious && comparisonData.changesFromPrevious.bodyFatPercentage && (
              <div className="bg-[#1e293b] p-2 sm:p-4 rounded-lg">
                <h4 className="text-sm font-semibold text-gray-400 mb-2">Changes from Previous</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">Body Fat:</span>
                    <span className={`font-semibold ${getChangeColor(comparisonData.changesFromPrevious.bodyFatPercentage.change)}`}>
                      {comparisonData.changesFromPrevious.bodyFatPercentage.change > 0 ? '+' : ''}
                      {comparisonData.changesFromPrevious.bodyFatPercentage.change.toFixed(1)}%
                    </span>
                    <span className="text-sm text-gray-500">
                      ({comparisonData.changesFromPrevious.bodyFatPercentage.changePercent}%)
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Body Measurements Grid with Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6 mb-6">
          <div className="bg-[#0f172a] p-3 sm:p-6 rounded-lg">
            <div className="flex items-center gap-2 mb-4">
              <FaRuler className="text-green-400" />
              <h3 className="text-lg font-bold text-white">Upper Body</h3>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Chest', field: 'chest' },
                { label: 'Shoulders', field: 'shoulders' },
                { label: 'Left Arm', field: 'leftArm' },
                { label: 'Right Arm', field: 'rightArm' },
                { label: 'Left Forearm', field: 'leftForearm' },
                { label: 'Right Forearm', field: 'rightForearm' }
              ].map(({ label, field }) => (
                <div key={field} className="flex justify-between items-center">
                  <span className="text-gray-400">{label}</span>
                  <div className="text-right">
                    <div className="font-semibold text-white">
                      {formatMeasurement(measurement[field], measurement.unitSystem)}
                    </div>
                    {comparisonData && comparisonData.changesFromPrevious && comparisonData.changesFromPrevious.measurements[field] && (
                      <div className={`text-xs ${getChangeColor(comparisonData.changesFromPrevious.measurements[field].change)}`}>
                        {formatChange(comparisonData.changesFromPrevious.measurements[field].change, measurement.unitSystem)}
                        <span className="text-gray-500 ml-1">
                          ({comparisonData.changesFromPrevious.measurements[field].changePercent}%)
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#0f172a] p-3 sm:p-6 rounded-lg">
            <div className="flex items-center gap-2 mb-4">
              <FaRuler className="text-purple-400" />
              <h3 className="text-lg font-bold text-white">Core & Lower Body</h3>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Waist', field: 'waist' },
                { label: 'Hips', field: 'hips' },
                { label: 'Left Thigh', field: 'leftThigh' },
                { label: 'Right Thigh', field: 'rightThigh' },
                { label: 'Left Calf', field: 'leftCalf' },
                { label: 'Right Calf', field: 'rightCalf' }
              ].map(({ label, field }) => (
                <div key={field} className="flex justify-between items-center">
                  <span className="text-gray-400">{label}</span>
                  <div className="text-right">
                    <div className="font-semibold text-white">
                      {formatMeasurement(measurement[field], measurement.unitSystem)}
                    </div>
                    {comparisonData && comparisonData.changesFromPrevious && comparisonData.changesFromPrevious.measurements[field] && (
                      <div className={`text-xs ${getChangeColor(comparisonData.changesFromPrevious.measurements[field].change)}`}>
                        {formatChange(comparisonData.changesFromPrevious.measurements[field].change, measurement.unitSystem)}
                        <span className="text-gray-500 ml-1">
                          ({comparisonData.changesFromPrevious.measurements[field].changePercent}%)
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Progress Pictures */}
        {measurement.progressPictures && (
          <div className="bg-[#0f172a] p-3 sm:p-6 rounded-lg mb-6">
            <div className="flex items-center gap-2 mb-4">
              <FaCamera className="text-yellow-400" />
              <h3 className="text-lg font-bold text-white">Progress Pictures</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {measurement.progressPictures.front && (
                <div className="relative group">
                  <img
                    src={measurement.progressPictures.front}
                    alt="Front view"
                    className="w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => window.open(measurement.progressPictures.front, '_blank')}
                  />
                  <div className="absolute bottom-2 left-2 bg-black bg-opacity-60 px-2 py-1 rounded text-xs text-white">Front View</div>
                </div>
              )}
              {measurement.progressPictures.side && (
                <div className="relative group">
                  <img
                    src={measurement.progressPictures.side}
                    alt="Side view"
                    className="w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => window.open(measurement.progressPictures.side, '_blank')}
                  />
                  <div className="absolute bottom-2 left-2 bg-black bg-opacity-60 px-2 py-1 rounded text-xs text-white">Side View</div>
                </div>
              )}
              {measurement.progressPictures.back && (
                <div className="relative group">
                  <img
                    src={measurement.progressPictures.back}
                    alt="Back view"
                    className="w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => window.open(measurement.progressPictures.back, '_blank')}
                  />
                  <div className="absolute bottom-2 left-2 bg-black bg-opacity-60 px-2 py-1 rounded text-xs text-white">Back View</div>
                </div>
              )}
            </div>
            {!measurement.progressPictures.front && !measurement.progressPictures.side && !measurement.progressPictures.back && (
              <div className="text-center py-8 text-gray-400">
                <p>No progress pictures available for this measurement.</p>
              </div>
            )}
          </div>
        )}

        {/* Notes */}
        {measurement.notes && (
          <div className="bg-[#0f172a] p-3 sm:p-6 rounded-lg mb-6">
            <div className="flex items-center gap-2 mb-4">
              <FaStickyNote className="text-orange-400" />
              <h3 className="text-lg font-bold text-white">Notes</h3>
            </div>
            <div className="text-gray-300 whitespace-pre-wrap">
              {measurement.notes}
            </div>
          </div>
        )}

        {/* Additional Info */}
        <div className="bg-[#0f172a] p-3 sm:p-6 rounded-lg">
          <div className="flex items-center gap-2 mb-4">
            <FaCalendar className="text-indigo-400" />
            <h3 className="text-lg font-bold text-white">Additional Information</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-gray-400">Unit System</span>
              <div className="font-semibold text-white capitalize">
                {measurement.unitSystem}
              </div>
            </div>
            <div>
              <span className="text-gray-400">Measurement Date</span>
              <div className="font-semibold text-white">
                {formatDate(measurement.measurementDate)}
              </div>
            </div>
            {measurement.createdAt && (
              <div>
                <span className="text-gray-400">Recorded On</span>
                <div className="font-semibold text-white">
                  {formatDate(measurement.createdAt)}
                </div>
              </div>
            )}
            {measurement.updatedAt && measurement.updatedAt !== measurement.createdAt && (
              <div>
                <span className="text-gray-400">Last Updated</span>
                <div className="font-semibold text-white">
                  {formatDate(measurement.updatedAt)}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end gap-3 p-6 border-t border-gray-700">
        <button
          onClick={onClose}
          className="px-6 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors"
        >
          Close
        </button>
      </div>
    </BaseModal>
  );
};

export default MeasurementDetailsModal; 