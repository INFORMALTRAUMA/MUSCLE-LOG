import React from 'react';
import PropTypes from 'prop-types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const MeasurementExportBar = ({ measurements }) => {
  const handleExportCSV = () => {
    if (!measurements.length) return;
    const fields = [
      'measurementDate', 'weight', 'chest', 'waist', 'hips', 'shoulders',
      'leftArm', 'rightArm', 'leftForearm', 'rightForearm',
      'leftThigh', 'rightThigh', 'leftCalf', 'rightCalf', 'neck', 'notes', 'unitSystem'
    ];
    const csvRows = [
      fields.join(','),
      ...measurements.map(m => fields.map(f => m[f] ?? '').join(','))
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'measurements.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(measurements, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'measurements.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    const fields = [
      'Date', 'Weight', 'Chest', 'Waist', 'Hips', 'Shoulders',
      'L Arm', 'R Arm', 'L Forearm', 'R Forearm',
      'L Thigh', 'R Thigh', 'L Calf', 'R Calf', 'Neck', 'Notes', 'Unit'
    ];
    const rows = measurements.map(m => [
      new Date(m.measurementDate).toLocaleDateString(),
      m.weight,
      m.chest, m.waist, m.hips, m.shoulders,
      m.leftArm, m.rightArm, m.leftForearm, m.rightForearm,
      m.leftThigh, m.rightThigh, m.leftCalf, m.rightCalf,
      m.neck, m.notes, m.unitSystem
    ]);
    doc.text('Measurement History', 14, 16);
    autoTable(doc, {
      head: [fields],
      body: rows,
      startY: 20,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [30, 41, 59] },
      margin: { left: 8, right: 8 },
      tableWidth: 'auto',
    });
    doc.save('measurements.pdf');
  };

  return (
    <div className="flex justify-end gap-2 mb-2">
      <button
        onClick={handleExportCSV}
        className="px-3 py-1 bg-green-700 hover:bg-green-800 rounded text-white text-sm"
      >
        Export CSV
      </button>
      <button
        onClick={handleExportJSON}
        className="px-3 py-1 bg-yellow-700 hover:bg-yellow-800 rounded text-white text-sm"
      >
        Export JSON
      </button>
      <button
        onClick={handleExportPDF}
        className="px-3 py-1 bg-blue-700 hover:bg-blue-800 rounded text-white text-sm"
      >
        Export PDF
      </button>
    </div>
  );
};

MeasurementExportBar.propTypes = {
  measurements: PropTypes.array.isRequired,
};

export default MeasurementExportBar; 