import { useState, useEffect } from 'react';
import { FaTimes, FaCamera, FaCalendar, FaWeight, FaChevronLeft, FaChevronRight, FaDownload, FaTrash, FaEdit, FaExpand, FaCompress } from 'react-icons/fa';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import BaseModal from './BaseModal';

const ProgressPicturesModal = ({ onClose, isOpen }) => {
  const { user } = useAuth();
  const [measurements, setMeasurements] = useState([]);
  const [selectedMeasurement, setSelectedMeasurement] = useState(null);
  const [selectedView, setSelectedView] = useState('front'); // front, side, back
  const [fullscreenImage, setFullscreenImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comparisonMode, setComparisonMode] = useState(false);
  const [comparisonMeasurement, setComparisonMeasurement] = useState(null);

  useEffect(() => {
    fetchMeasurements();
  }, [user]);

  const fetchMeasurements = async () => {
    try {
      setLoading(true);
      const response = await api.get('/body-measurements');
      const measurementsWithPictures = response.data.filter(m => 
        m.progressPictures && (
          m.progressPictures.front || 
          m.progressPictures.side || 
          m.progressPictures.back
        )
      );
      setMeasurements(measurementsWithPictures);
      if (measurementsWithPictures.length > 0) {
        setSelectedMeasurement(measurementsWithPictures[0]);
      }
    } catch (error) {
      console.error('Error fetching measurements:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatWeight = (weight, unitSystem = 'imperial') => {
    if (!weight) return '-';
    return unitSystem === 'metric' ? `${weight} kg` : `${weight} lbs`;
  };

  const getAvailableViews = (measurement) => {
    if (!measurement?.progressPictures) return [];
    const views = [];
    if (measurement.progressPictures.front) views.push('front');
    if (measurement.progressPictures.side) views.push('side');
    if (measurement.progressPictures.back) views.push('back');
    return views;
  };

  const handleViewChange = (view) => {
    setSelectedView(view);
  };

  const handleFullscreen = (imageUrl) => {
    setFullscreenImage(imageUrl);
  };

  const handleDownload = async (imageUrl, measurement, view) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `progress-${view}-${formatDate(measurement.measurementDate)}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading image:', error);
    }
  };

  const handleDeletePicture = async (measurement, view) => {
    if (!window.confirm(`Are you sure you want to delete the ${view} view for this measurement?`)) {
      return;
    }

    try {
      const updatedPictures = { ...measurement.progressPictures };
      updatedPictures[view] = null;

      await api.put(`/body-measurements/${measurement.id}`, {
        progressPictures: updatedPictures
      });

      // Update local state
      setMeasurements(measurements.map(m => 
        m.id === measurement.id 
          ? { ...m, progressPictures: updatedPictures }
          : m
      ));

      // Update selected measurement if it's the current one
      if (selectedMeasurement?.id === measurement.id) {
        setSelectedMeasurement({ ...selectedMeasurement, progressPictures: updatedPictures });
      }

      // If no more pictures for this view, switch to another available view
      const availableViews = getAvailableViews({ ...measurement, progressPictures: updatedPictures });
      if (!availableViews.includes(selectedView) && availableViews.length > 0) {
        setSelectedView(availableViews[0]);
      }
    } catch (error) {
      console.error('Error deleting picture:', error);
    }
  };

  const getCurrentImage = () => {
    if (!selectedMeasurement?.progressPictures) return null;
    return selectedMeasurement.progressPictures[selectedView];
  };

  const getComparisonImage = () => {
    if (!comparisonMeasurement?.progressPictures) return null;
    return comparisonMeasurement.progressPictures[selectedView];
  };

  if (loading) {
    return (
      <BaseModal isOpen={isOpen} onClose={onClose} title="Progress Pictures" maxWidth="max-w-7xl">
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </BaseModal>
    );
  }

  if (measurements.length === 0) {
    return (
      <BaseModal isOpen={isOpen} onClose={onClose} title="Progress Pictures" maxWidth="max-w-md">
        <div className="text-center py-8">
          <FaCamera className="text-gray-400 text-4xl mx-auto mb-4" />
          <p className="text-gray-400 mb-4">No progress pictures found</p>
          <p className="text-sm text-gray-500">Add progress pictures to your measurements to track visual progress over time.</p>
        </div>
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </BaseModal>
    );
  }

  return (
    <BaseModal isOpen={isOpen} onClose={onClose} title="Progress Pictures" maxWidth="max-w-sm sm:max-w-lg md:max-w-2xl lg:max-w-4xl xl:max-w-7xl w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-2 sm:p-6 border-b border-gray-700 gap-2 sm:gap-0 w-full">
          <div className="w-full">
            <h2 className="text-base sm:text-2xl font-bold text-white break-words truncate">Progress Pictures</h2>
            <p className="text-gray-400 text-xs sm:text-base">Track your visual progress over time</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setComparisonMode(!comparisonMode)}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                comparisonMode 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                  : 'bg-gray-600 hover:bg-gray-500 text-white'
              }`}
            >
              Comparison Mode
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <FaTimes className="text-gray-400 text-xl" />
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row flex-1 overflow-hidden w-full gap-3">
          {/* Sidebar - Measurement Timeline (hide on mobile, show on md+) */}
          <div className="hidden md:block w-80 bg-[#0f172a] border-r border-gray-700 overflow-y-auto">
            <div className="p-4">
              <h3 className="text-lg font-bold text-white mb-4">Timeline</h3>
              <div className="space-y-2">
                {measurements.map((measurement) => (
                  <div
                    key={measurement.id}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedMeasurement?.id === measurement.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-[#1e293b] hover:bg-[#374151] text-gray-300'
                    }`}
                    onClick={() => setSelectedMeasurement(measurement)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-semibold">
                        {formatWeight(measurement.weight, measurement.unitSystem)}
                      </div>
                      <div className="text-sm opacity-75">
                        {formatDate(measurement.measurementDate)}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {getAvailableViews(measurement).map(view => (
                        <div
                          key={view}
                          className={`w-2 h-2 rounded-full ${
                            view === selectedView && selectedMeasurement?.id === measurement.id
                              ? 'bg-white'
                              : 'bg-gray-500'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col p-2 sm:p-4 gap-3 w-full">
            {selectedMeasurement && (
              <>
                {/* View Selector */}
                <div className="p-2 sm:p-4 border-b border-gray-700 w-full">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 w-full">
                    <div className="flex gap-2 w-full flex-wrap">
                      {getAvailableViews(selectedMeasurement).map(view => (
                        <button
                          key={view}
                          onClick={() => handleViewChange(view)}
                          className={`px-3 py-1 rounded text-xs sm:text-sm capitalize transition-colors w-full sm:w-auto ${
                            selectedView === view
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-600 hover:bg-gray-500 text-gray-300'
                          }`}
                        >
                          {view} View
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Image Display */}
                <div className="flex-1 p-4 overflow-hidden">
                  <div className={`h-full ${comparisonMode ? 'grid grid-cols-2 gap-4' : ''}`}>
                    {/* Current Image */}
                    <div className="relative h-full">
                      {getCurrentImage() ? (
                        <>
                          <img
                            src={getCurrentImage()}
                            alt={`${selectedView} view`}
                            className="w-full h-full object-contain rounded-lg"
                          />
                          <div className="absolute top-4 right-4 flex gap-2">
                            <button
                              onClick={() => handleFullscreen(getCurrentImage())}
                              className="p-2 bg-black bg-opacity-50 hover:bg-opacity-75 rounded-lg transition-colors"
                              title="Fullscreen"
                            >
                              <FaExpand className="text-white" />
                            </button>
                            <button
                              onClick={() => handleDownload(getCurrentImage(), selectedMeasurement, selectedView)}
                              className="p-2 bg-black bg-opacity-50 hover:bg-opacity-75 rounded-lg transition-colors"
                              title="Download"
                            >
                              <FaDownload className="text-white" />
                            </button>
                            <button
                              onClick={() => handleDeletePicture(selectedMeasurement, selectedView)}
                              className="p-2 bg-black bg-opacity-50 hover:bg-opacity-75 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <FaTrash className="text-white" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#0f172a] rounded-lg">
                          <div className="text-center text-gray-400">
                            <FaCamera className="text-4xl mx-auto mb-2" />
                            <p>No {selectedView} view available</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Comparison Image */}
                    {comparisonMode && (
                      <div className="relative h-full">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-white font-semibold">Comparison</h4>
                          <select
                            value={comparisonMeasurement?.id || ''}
                            onChange={(e) => {
                              const measurement = measurements.find(m => m.id === e.target.value);
                              setComparisonMeasurement(measurement);
                            }}
                            className="bg-[#0f172a] text-white border border-gray-600 rounded px-2 py-1 text-sm"
                          >
                            <option value="">Select measurement</option>
                            {measurements
                              .filter(m => m.id !== selectedMeasurement.id)
                              .map(m => (
                                <option key={m.id} value={m.id}>
                                  {formatDate(m.measurementDate)} - {formatWeight(m.weight, m.unitSystem)}
                                </option>
                              ))
                            }
                          </select>
                        </div>
                        {getComparisonImage() ? (
                          <>
                            <img
                              src={getComparisonImage()}
                              alt={`${selectedView} view comparison`}
                              className="w-full h-full object-contain rounded-lg"
                            />
                            <div className="absolute top-4 right-4 flex gap-2">
                              <button
                                onClick={() => handleFullscreen(getComparisonImage())}
                                className="p-2 bg-black bg-opacity-50 hover:bg-opacity-75 rounded-lg transition-colors"
                                title="Fullscreen"
                              >
                                <FaExpand className="text-white" />
                              </button>
                              <button
                                onClick={() => handleDownload(getComparisonImage(), comparisonMeasurement, selectedView)}
                                className="p-2 bg-black bg-opacity-50 hover:bg-opacity-75 rounded-lg transition-colors"
                                title="Download"
                              >
                                <FaDownload className="text-white" />
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[#0f172a] rounded-lg">
                            <div className="text-center text-gray-400">
                              <FaCamera className="text-4xl mx-auto mb-2" />
                              <p>Select a measurement to compare</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Fullscreen Image Modal */}
        {fullscreenImage && (
          <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[60] p-4">
            <div className="relative max-w-full max-h-full">
              <img
                src={fullscreenImage}
                alt="Fullscreen view"
                className="max-w-full max-h-full object-contain"
              />
              <button
                onClick={() => setFullscreenImage(null)}
                className="absolute top-4 right-4 p-2 bg-black bg-opacity-50 hover:bg-opacity-75 rounded-lg transition-colors"
              >
                <FaCompress className="text-white text-xl" />
              </button>
            </div>
          </div>
        )}
    </BaseModal>
  );
};

export default ProgressPicturesModal; 