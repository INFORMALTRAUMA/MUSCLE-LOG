import { useMemo, useState, useEffect } from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { FaArrowUp, FaArrowDown, FaStar, FaChevronDown, FaChevronRight, FaExclamationTriangle } from 'react-icons/fa';

const MEASUREMENT_FIELDS = [
  { key: 'chest', label: 'Chest' },
  { key: 'shoulders', label: 'Shoulders' },
  { key: 'leftArm', label: 'Left Arm' },
  { key: 'rightArm', label: 'Right Arm' },
  { key: 'leftForearm', label: 'Left Forearm' },
  { key: 'rightForearm', label: 'Right Forearm' },
  { key: 'leftThigh', label: 'Left Thigh' },
  { key: 'rightThigh', label: 'Right Thigh' },
  { key: 'leftCalf', label: 'Left Calf' },
  { key: 'rightCalf', label: 'Right Calf' },
  { key: 'neck', label: 'Neck' },
];

const getTrend = (data, key) => {
  if (!data.length) return 0;
  const first = data[0][key];
  const last = data[data.length - 1][key];
  if (first == null || last == null) return 0;
  return last - first;
};

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
};

const MeasurementTrends = ({ measurements, unitSystem = 'imperial' }) => {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(!isMobile ? true : false);
  useEffect(() => { setOpen(!isMobile ? true : false); }, [isMobile]);

  // Calculate trends for each field
  const trends = useMemo(() => {
    return MEASUREMENT_FIELDS.map(field => {
      const trend = getTrend(measurements, field.key);
      return { ...field, trend };
    }).filter(field => field.trend !== 0); // Filter out fields with no change
  }, [measurements]);

  // Find best and worst (only among fields that have changes)
  const best = trends.length > 0 ? trends.reduce((a, b) => (b.trend > a.trend ? b : a), trends[0]) : null;
  const worst = trends.length > 0 ? trends.reduce((a, b) => (b.trend < a.trend ? b : a), trends[0]) : null;

  return (
    <div className="mb-6">
      <button
        className="flex items-center gap-2 text-lg font-bold mb-4 focus:outline-none text-white"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-controls="trends-panel"
      >
        {open ? <FaChevronDown /> : <FaChevronRight />}
        Measurement Trends
        <span className="text-xs font-normal text-gray-400">({open ? 'Hide' : 'Show'})</span>
      </button>
      {open && (
        <div id="trends-panel">
          {/* Legend */}
          {(best || worst) && (
            <div className="flex flex-wrap gap-4 mb-4 text-sm">
              {best && (
                <div className="flex items-center gap-2">
                  <FaStar className="text-green-400" />
                  <span className="text-gray-300">Best Progress: {best.label} (+{best.trend.toFixed(1)})</span>
                </div>
              )}
              {worst && (
                <div className="flex items-center gap-2">
                  <FaExclamationTriangle className="text-red-400" />
                  <span className="text-gray-300">Needs Attention: {worst.label} ({worst.trend > 0 ? '+' : ''}{worst.trend.toFixed(1)})</span>
                </div>
              )}
            </div>
          )}
          {!best && !worst && measurements.length > 1 && (
            <div className="mb-4 text-sm text-gray-400 text-center">
              No significant changes detected across measurements
            </div>
          )}
          <div className="flex overflow-x-auto gap-4 md:grid md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 md:gap-4">
            {MEASUREMENT_FIELDS.map(field => {
              const data = measurements.map(m => ({
                date: m.measurementDate,
                value: m[field.key]
              })).filter(d => d.value != null);
              if (!data.length) return null;
              const trend = getTrend(measurements, field.key);
              const isBest = best && best.key === field.key && trend !== 0;
              const isWorst = worst && worst.key === field.key && trend !== 0;
              return (
                <div
                  key={field.key}
                  className={`min-w-[160px] bg-[#1e293b] rounded-lg p-4 flex-shrink-0 flex flex-col items-center relative border-2 ${
                    isBest ? 'border-green-500' : isWorst ? 'border-red-500' : 'border-transparent'
                  } ${isWorst ? 'shadow-lg shadow-red-500/20' : ''}`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold text-white">{field.label}</span>
                    {isBest && <FaStar className="text-green-400" title="Best Progress" />}
                    {isWorst && <FaExclamationTriangle className="text-red-400 animate-pulse" title="Needs Attention" />}
                  </div>
                  <div className="text-2xl font-bold mb-1 text-white">
                    {data[data.length - 1].value} {unitSystem === 'metric' ? 'cm' : 'in'}
                  </div>
                  <div className="flex items-center gap-1 mb-2">
                    {trend > 0 && <FaArrowUp className="text-green-400" />}
                    {trend < 0 && <FaArrowDown className="text-red-400" />}
                    <span className={trend > 0 ? 'text-green-400' : trend < 0 ? 'text-red-400' : 'text-gray-400'}>
                      {trend > 0 ? '+' : ''}{trend.toFixed(1)}
                    </span>
                  </div>
                  <div className="w-full h-12">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke={isBest ? '#22c55e' : isWorst ? '#ef4444' : '#3B82F6'}
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default MeasurementTrends; 