export function calculateTimelineOptions(current1RM, goal1RM, experienceLevel) {
  if (!current1RM || !goal1RM || current1RM >= goal1RM) return [];
  const weightDiff = goal1RM - current1RM;
  const percentIncrease = (weightDiff / current1RM) * 100;
  const weeklyRates = { Beginner: 0.02, Intermediate: 0.015, Advanced: 0.01 };
  const baseRate = weeklyRates[experienceLevel];
  const estWeeks = Math.ceil(percentIncrease / (baseRate * 100));
  return [
    { weeks: Math.max(estWeeks - 2, 4), label: 'Aggressive', description: 'Faster progress (higher risk)' },
    { weeks: Math.max(estWeeks, 6), label: 'Recommended', description: 'Balanced approach' },
    { weeks: Math.max(estWeeks + 3, 8), label: 'Slow', description: 'Safe, steady progress' }
  ];
} 