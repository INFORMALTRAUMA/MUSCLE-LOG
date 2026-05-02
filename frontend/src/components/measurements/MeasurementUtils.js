// Measurement utility functions for calculations and formatting

export const getBMICategory = (bmi) => {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
};

export const getBodyFatCategory = (gender, bf) => {
  if (!bf) return '';
  if (gender === 'male') {
    if (bf < 6) return 'Essential Fat';
    if (bf < 14) return 'Athletes';
    if (bf < 18) return 'Fitness';
    if (bf < 25) return 'Average';
    return 'Obese';
  } else {
    if (bf < 14) return 'Essential Fat';
    if (bf < 21) return 'Athletes';
    if (bf < 25) return 'Fitness';
    if (bf < 32) return 'Average';
    return 'Obese';
  }
};

export const estimateBodyFat = (gender, height, neck, waist, hips) => {
  if (!gender || !height || !neck || !waist) return null;
  // All in cm
  if (gender === 'male') {
    const bf = 495 /
      (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450;
    return bf;
  } else {
    if (!hips) return null;
    const bf = 495 /
      (1.29579 - 0.35004 * Math.log10(waist + hips - neck) + 0.22100 * Math.log10(height)) - 450;
    return bf;
  }
};

export function toCm(value, unitSystem) {
  return value ? (unitSystem === 'imperial' ? value * 2.54 : value) : undefined;
}

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString();
};

export const formatWeight = (weight, unitSystem = 'imperial') => {
  return unitSystem === 'metric' ? `${weight} kg` : `${weight} lbs`;
};

export const formatMeasurement = (value, unitSystem = 'imperial') => {
  if (!value) return '-';
  return unitSystem === 'metric' ? `${value} cm` : `${value} in`;
};

export const toLbs = (kg) => (kg * 2.20462).toFixed(1);
export const toKg = (lbs) => (lbs / 2.20462).toFixed(1); 