import { useState, useEffect, useMemo } from 'react';
import { FaTimes, FaCamera, FaWeight, FaRuler } from 'react-icons/fa';
import PropTypes from 'prop-types';
import BaseModal from './BaseModal';

// Body fat calculation functions
const estimateBodyFat = (gender, height, neck, waist, hips) => {
  if (!gender || !height || !neck || !waist) return null;
  // All in cm
  if (gender === 'male') {
    // US Navy: 495 / (1.0324 - 0.19077 * log10(waist - neck) + 0.15456 * log10(height)) - 450
    const bf = 495 /
      (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450;
    return bf;
  } else {
    if (!hips) return null;
    // US Navy: 495 / (1.29579 - 0.35004 * log10(waist + hips - neck) + 0.22100 * log10(height)) - 450
    const bf = 495 /
      (1.29579 - 0.35004 * Math.log10(waist + hips - neck) + 0.22100 * Math.log10(height)) - 450;
    return bf;
  }
};

const getStoredHeight = () => {
  const h = localStorage.getItem('userHeight');
  return h ? parseFloat(h) : null;
};

const getStoredGender = () => {
  const g = localStorage.getItem('userGender');
  return g || null;
};

const MeasurementForm = ({ measurement, onSubmit, onClose, isOpen }) => {
  const [formData, setFormData] = useState({
    weight: '',
    chest: '',
    waist: '',
    hips: '',
    leftArm: '',
    rightArm: '',
    leftForearm: '',
    rightForearm: '',
    leftThigh: '',
    rightThigh: '',
    leftCalf: '',
    rightCalf: '',
    neck: '',
    shoulders: '',
    notes: '',
    unitSystem: 'imperial',
    measurementDate: new Date().toISOString().split('T')[0]
  });

  const [progressPictures, setProgressPictures] = useState({
    front: null,
    side: null,
    back: null
  });

  useEffect(() => {
    if (measurement) {
      setFormData({
        weight: measurement.weight || '',
        chest: measurement.chest || '',
        waist: measurement.waist || '',
        hips: measurement.hips || '',
        leftArm: measurement.leftArm || '',
        rightArm: measurement.rightArm || '',
        leftForearm: measurement.leftForearm || '',
        rightForearm: measurement.rightForearm || '',
        leftThigh: measurement.leftThigh || '',
        rightThigh: measurement.rightThigh || '',
        leftCalf: measurement.leftCalf || '',
        rightCalf: measurement.rightCalf || '',
        neck: measurement.neck || '',
        shoulders: measurement.shoulders || '',
        notes: measurement.notes || '',
        unitSystem: measurement.unitSystem || 'imperial',
        measurementDate: measurement.measurementDate ? new Date(measurement.measurementDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
      });

      if (measurement.progressPictures) {
        setProgressPictures(measurement.progressPictures);
      }
    }
  }, [measurement]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePictureUpload = (view, file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setProgressPictures(prev => ({
        ...prev,
        [view]: e.target.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.weight) {
      alert('Weight is required');
      return;
    }

    // Get stored gender and height for body fat calculation
    const gender = getStoredGender();
    const height = getStoredHeight();
    
    // Calculate body fat percentage if we have the required measurements
    let calculatedBodyFat = null;
    if (gender && height && formData.neck && formData.waist) {
      const neck = parseFloat(formData.neck);
      const waist = parseFloat(formData.waist);
      const hips = formData.hips ? parseFloat(formData.hips) : null;
      // Convert measurements to cm if they're in imperial
      const neckCm = formData.unitSystem === 'imperial' ? neck * 2.54 : neck;
      const waistCm = formData.unitSystem === 'imperial' ? waist * 2.54 : waist;
      const hipsCm = hips ? (formData.unitSystem === 'imperial' ? hips * 2.54 : hips) : null;
      console.log('Body Fat Calculation:', { gender, height, neckCm, waistCm, hipsCm });
      calculatedBodyFat = estimateBodyFat(gender, height, neckCm, waistCm, gender === 'female' ? hipsCm : undefined);
      console.log('Calculated Body Fat %:', calculatedBodyFat);
    }

    const submissionData = {
      ...formData,
      weight: parseFloat(formData.weight),
      chest: formData.chest ? parseFloat(formData.chest) : undefined,
      waist: formData.waist ? parseFloat(formData.waist) : undefined,
      hips: formData.hips ? parseFloat(formData.hips) : undefined,
      leftArm: formData.leftArm ? parseFloat(formData.leftArm) : undefined,
      rightArm: formData.rightArm ? parseFloat(formData.rightArm) : undefined,
      leftForearm: formData.leftForearm ? parseFloat(formData.leftForearm) : undefined,
      rightForearm: formData.rightForearm ? parseFloat(formData.rightForearm) : undefined,
      leftThigh: formData.leftThigh ? parseFloat(formData.leftThigh) : undefined,
      rightThigh: formData.rightThigh ? parseFloat(formData.rightThigh) : undefined,
      leftCalf: formData.leftCalf ? parseFloat(formData.leftCalf) : undefined,
      rightCalf: formData.rightCalf ? parseFloat(formData.rightCalf) : undefined,
      neck: formData.neck ? parseFloat(formData.neck) : undefined,
      shoulders: formData.shoulders ? parseFloat(formData.shoulders) : undefined,
      bodyFatPercentage: (calculatedBodyFat && calculatedBodyFat > 0 && isFinite(calculatedBodyFat)) ? calculatedBodyFat : undefined,
      progressPictures,
      measurementDate: new Date(formData.measurementDate)
    };
    console.log('Measurement Submission Data:', submissionData);

    if (measurement) {
      onSubmit(measurement.id, submissionData);
    } else {
      onSubmit(submissionData);
    }
  };

  // Calculate body fat percentage live as user types
  const gender = getStoredGender();
  const height = getStoredHeight();
  const bodyFat = useMemo(() => {
    if (gender && height && formData.neck && formData.waist) {
      const neck = parseFloat(formData.neck);
      const waist = parseFloat(formData.waist);
      const hips = formData.hips ? parseFloat(formData.hips) : null;
      const neckCm = formData.unitSystem === 'imperial' ? neck * 2.54 : neck;
      const waistCm = formData.unitSystem === 'imperial' ? waist * 2.54 : waist;
      const hipsCm = hips ? (formData.unitSystem === 'imperial' ? hips * 2.54 : hips) : null;
      return estimateBodyFat(gender, height, neckCm, waistCm, gender === 'female' ? hipsCm : undefined);
    }
    return null;
  }, [gender, height, formData.neck, formData.waist, formData.hips, formData.unitSystem]);

  return (
    <BaseModal isOpen={isOpen} onClose={onClose} title={measurement ? 'Edit Measurement' : 'Add New Measurement'}>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Show live body fat percentage if available */}
        {bodyFat !== null && !isNaN(bodyFat) && (
          <div className="mb-2 text-center">
            <span className="text-sm text-gray-300">Estimated Body Fat: </span>
            <span className="text-lg font-bold text-pink-400">{bodyFat.toFixed(1)}%</span>
          </div>
        )}
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <FaWeight className="inline mr-2" />
                Weight *
              </label>
              <input
                type="number"
                step="0.1"
                name="weight"
                value={formData.weight}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
                placeholder={formData.unitSystem === 'imperial' ? 'lbs' : 'kg'}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Unit System
              </label>
              <select
                name="unitSystem"
                value={formData.unitSystem}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
              >
                <option value="imperial">Imperial (lbs, inches)</option>
                <option value="metric">Metric (kg, cm)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Measurement Date
              </label>
              <input
                type="date"
                name="measurementDate"
                value={formData.measurementDate}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Body Measurements */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <FaRuler className="mr-2" />
              Body Measurements
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Chest</label>
                <input
                  type="number"
                  step="0.1"
                  name="chest"
                  value={formData.chest}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
                  placeholder={formData.unitSystem === 'imperial' ? 'inches' : 'cm'}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Waist</label>
                <input
                  type="number"
                  step="0.1"
                  name="waist"
                  value={formData.waist}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
                  placeholder={formData.unitSystem === 'imperial' ? 'inches' : 'cm'}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Neck</label>
                <input
                  type="number"
                  step="0.1"
                  name="neck"
                  value={formData.neck}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
                  placeholder={formData.unitSystem === 'imperial' ? 'inches' : 'cm'}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Hips</label>
                <input
                  type="number"
                  step="0.1"
                  name="hips"
                  value={formData.hips}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
                  placeholder={formData.unitSystem === 'imperial' ? 'inches' : 'cm'}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Shoulders</label>
                <input
                  type="number"
                  step="0.1"
                  name="shoulders"
                  value={formData.shoulders}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
                  placeholder={formData.unitSystem === 'imperial' ? 'inches' : 'cm'}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Left Arm</label>
                <input
                  type="number"
                  step="0.1"
                  name="leftArm"
                  value={formData.leftArm}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
                  placeholder={formData.unitSystem === 'imperial' ? 'inches' : 'cm'}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Right Arm</label>
                <input
                  type="number"
                  step="0.1"
                  name="rightArm"
                  value={formData.rightArm}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
                  placeholder={formData.unitSystem === 'imperial' ? 'inches' : 'cm'}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Left Forearm</label>
                <input
                  type="number"
                  step="0.1"
                  name="leftForearm"
                  value={formData.leftForearm}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
                  placeholder={formData.unitSystem === 'imperial' ? 'inches' : 'cm'}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Right Forearm</label>
                <input
                  type="number"
                  step="0.1"
                  name="rightForearm"
                  value={formData.rightForearm}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
                  placeholder={formData.unitSystem === 'imperial' ? 'inches' : 'cm'}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Left Thigh</label>
                <input
                  type="number"
                  step="0.1"
                  name="leftThigh"
                  value={formData.leftThigh}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
                  placeholder={formData.unitSystem === 'imperial' ? 'inches' : 'cm'}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Right Thigh</label>
                <input
                  type="number"
                  step="0.1"
                  name="rightThigh"
                  value={formData.rightThigh}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
                  placeholder={formData.unitSystem === 'imperial' ? 'inches' : 'cm'}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Left Calf</label>
                <input
                  type="number"
                  step="0.1"
                  name="leftCalf"
                  value={formData.leftCalf}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
                  placeholder={formData.unitSystem === 'imperial' ? 'inches' : 'cm'}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Right Calf</label>
                <input
                  type="number"
                  step="0.1"
                  name="rightCalf"
                  value={formData.rightCalf}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
                  placeholder={formData.unitSystem === 'imperial' ? 'inches' : 'cm'}
                />
              </div>
            </div>
          </div>

          {/* Progress Pictures */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <FaCamera className="mr-2" />
              Progress Pictures (Optional)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {['front', 'side', 'back'].map((view) => (
                <div key={view} className="text-center">
                  <label className="block text-sm font-medium text-gray-300 mb-2 capitalize">
                    {view} View
                  </label>
                  <div className="border-2 border-dashed border-gray-600 rounded-lg p-4 hover:border-blue-500 transition-colors">
                    {progressPictures[view] ? (
                      <div className="relative">
                        <img
                          src={progressPictures[view]}
                          alt={`${view} view`}
                          className="w-full h-32 object-cover rounded"
                        />
                        <button
                          type="button"
                          onClick={() => setProgressPictures(prev => ({ ...prev, [view]: null }))}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                        >
                          ×
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-32">
                        <FaCamera className="text-gray-400 text-2xl mb-2" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              handlePictureUpload(view, file);
                            }
                          }}
                          className="hidden"
                          id={`picture-${view}`}
                        />
                        <label
                          htmlFor={`picture-${view}`}
                          className="text-sm text-gray-400 cursor-pointer hover:text-blue-400"
                        >
                          Upload {view} photo
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows="3"
              className="w-full px-3 py-2 bg-[#0f172a] border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-500"
              placeholder="Any additional notes about this measurement..."
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-md text-white font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md text-white font-semibold transition-colors"
            >
              {measurement ? 'Update Measurement' : 'Add Measurement'}
            </button>
          </div>
        </form>
    </BaseModal>
  );
};

MeasurementForm.propTypes = {
  measurement: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  isOpen: PropTypes.bool.isRequired
};

export default MeasurementForm; 