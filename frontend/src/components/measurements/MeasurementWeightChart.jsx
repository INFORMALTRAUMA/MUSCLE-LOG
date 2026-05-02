import React from 'react';
import PropTypes from 'prop-types';
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { formatDate, toLbs, toKg } from './MeasurementUtils';

const MeasurementWeightChart = ({ measurements, weightUnit }) => {
  if (!measurements || measurements.length < 2) return null;
  return (
    <div className="bg-secondary p-6 rounded-2xl shadow-2xl border border-gray-800 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-white">Weight Progress</h2>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={measurements.map(m => ({
            date: formatDate(m.measurementDate),
            weight: m.weight
          }))}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="date" stroke="#9CA3AF" />
            <YAxis stroke="#9CA3AF" unit={weightUnit} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1e293b', 
                border: '1px solid #374151',
                borderRadius: '8px'
              }}
              formatter={(value) => `${value} ${weightUnit}`}
            />
            <Line 
              type="monotone" 
              dataKey="weight" 
              stroke="#3B82F6" 
              strokeWidth={2}
              dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

MeasurementWeightChart.propTypes = {
  measurements: PropTypes.array.isRequired,
  weightUnit: PropTypes.string.isRequired,
};

export default MeasurementWeightChart; 