import React, { useState, useEffect } from 'react';
import { FaPlus, FaChartLine, FaCamera, FaHistory, FaEdit, FaTrash, FaWeight, FaRuler } from 'react-icons/fa';
import api from '../api/axios';
import { toast } from 'react-hot-toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import MeasurementForm from '../components/measurements/MeasurementForm';
import MeasurementDetailsModal from '../components/measurements/MeasurementDetailsModal';
import ProgressPicturesModal from '../components/measurements/ProgressPicturesModal';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import MeasurementTrends from '../components/measurements/MeasurementTrends';
import { useAuth } from '../context/AuthContext';
import MeasurementList from '../components/measurements/MeasurementList';
import {
  getBMICategory,
  getBodyFatCategory,
  estimateBodyFat,
  toCm,
  formatDate,
  formatWeight,
  formatMeasurement,
  toLbs,
  toKg
} from '../components/measurements/MeasurementUtils';
import MeasurementStats from '../components/measurements/MeasurementStats';
import MeasurementProgressSummary from '../components/measurements/MeasurementProgressSummary';
import MeasurementWeightChart from '../components/measurements/MeasurementWeightChart';
import MeasurementExportBar from '../components/measurements/MeasurementExportBar';
import Header from '../components/ui/header';
import backgroundVideo from '../assets/BACKGROUND2.mp4';
import BackgroundVideo from '../components/BackgroundVideo';

const getStoredHeight = () => {
  const h = localStorage.getItem('userHeight');
  return h ? parseFloat(h) : '';
};
const setStoredHeight = (h) => localStorage.setItem('userHeight', h);

const getStoredGender = () => {
  const g = localStorage.getItem('userGender');
  return g || '';
};
const setStoredGender = (g) => localStorage.setItem('userGender', g);

const MeasurementsPage = () => {
  const { user } = useAuth();
  const [measurements, setMeasurements] = useState([]);
  const [latestMeasurement, setLatestMeasurement] = useState(null);
  const [progress, setProgress] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showProgressPictures, setShowProgressPictures] = useState(false);
  const [selectedMeasurement, setSelectedMeasurement] = useState(null);
  const [editingMeasurement, setEditingMeasurement] = useState(null);
  const [weightUnit, setWeightUnit] = useState('lbs'); // 'lbs' or 'kg'
  const [height, setHeight] = useState(getStoredHeight());
  const [editingHeight, setEditingHeight] = useState(false);
  const [gender, setGender] = useState(getStoredGender());
  const [editingGender, setEditingGender] = useState(false);

  useEffect(() => {
    fetchData();
  }, [user]);

  // Set weightUnit to match latest measurement's unitSystem
  useEffect(() => {
    if (latestMeasurement) {
      setWeightUnit(latestMeasurement.unitSystem === 'metric' ? 'kg' : 'lbs');
    }
  }, [latestMeasurement]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [measurementsRes, latestRes, progressRes, statsRes] = await Promise.all([
        api.get('/body-measurements'),
        api.get('/body-measurements/latest'),
        api.get('/body-measurements/progress'),
        api.get('/body-measurements/stats')
      ]);

      setMeasurements(measurementsRes.data);
      setLatestMeasurement(latestRes.data);
      setProgress(progressRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching measurements:', error);
      toast.error('Failed to load measurements');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMeasurement = async (measurementData) => {
    try {
      const response = await api.post('/body-measurements', measurementData);
      setMeasurements([response.data, ...measurements]);
      setLatestMeasurement(response.data);
      setShowAddForm(false);
      toast.success('Measurement added successfully!');
      fetchData(); // Refresh progress and stats
    } catch (error) {
      console.error('Error adding measurement:', error);
      toast.error('Failed to add measurement');
    }
  };

  const handleUpdateMeasurement = async (id, measurementData) => {
    try {
      const response = await api.put(`/body-measurements/${id}`, measurementData);
      setMeasurements(measurements.map(m => m.id === id ? response.data : m));
      setEditingMeasurement(null);
      toast.success('Measurement updated successfully!');
      fetchData(); // Refresh progress and stats
    } catch (error) {
      console.error('Error updating measurement:', error);
      toast.error('Failed to update measurement');
    }
  };

  const handleDeleteMeasurement = async (id) => {
    if (!window.confirm('Are you sure you want to delete this measurement?')) {
      return;
    }

    try {
      await api.delete(`/body-measurements/${id}`);
      setMeasurements(measurements.filter(m => m.id !== id));
      toast.success('Measurement deleted successfully!');
      fetchData(); // Refresh progress and stats
    } catch (error) {
      console.error('Error deleting measurement:', error);
      toast.error('Failed to delete measurement');
    }
  };

  // BMI calculation (always use metric for BMI)
  const latestWeightKg = latestMeasurement ? (latestMeasurement.unitSystem === 'imperial' ? latestMeasurement.weight / 2.20462 : latestMeasurement.weight) : null;
  const heightM = height ? height / 100 : null;
  const bmi = latestWeightKg && heightM ? (latestWeightKg / (heightM * heightM)).toFixed(1) : null;
  const bmiCategory = bmi ? getBMICategory(bmi) : null;

  // Body Fat Percentage - Always estimate using US Navy formula
  let bodyFat = null;
  if (latestMeasurement) {
    const unit = latestMeasurement.unitSystem || 'imperial';
    bodyFat = estimateBodyFat(
      gender,
      toCm(height, unit),
      toCm(latestMeasurement.neck, unit),
      toCm(latestMeasurement.waist, unit),
      toCm(latestMeasurement.hips, unit)
    );
  }
  const bodyFatCategory = bodyFat ? getBodyFatCategory(gender, bodyFat) : null;

  // Handlers for editing height/gender
  const handleHeightSubmit = (e, isInput) => {
    if (e && e.preventDefault) e.preventDefault();
    if (isInput) {
      setHeight(e.target.value);
      return;
    }
    setStoredHeight(height);
    setEditingHeight(false);
  };
  const handleGenderSubmit = (e, isInput) => {
    if (e && e.preventDefault) e.preventDefault();
    if (isInput) {
      setGender(e.target.value);
      return;
    }
    setStoredGender(gender);
    setEditingGender(false);
  };

  // Modal open/close logic
  const isFormOpen = !!(showAddForm || editingMeasurement);
  const isDetailsOpen = !!selectedMeasurement;
  const isPicturesOpen = showProgressPictures;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-black text-white relative overflow-hidden overflow-x-hidden">
      {/* Video Background */}
      <BackgroundVideo src={backgroundVideo} />
      
      {/* Overlay for readability */}
      <div className="fixed top-0 left-0 w-full h-full bg-black/80 md:bg-black/70 z-10 pointer-events-none" />
      <div className="relative z-20 pb-[env(safe-area-inset-bottom)] min-h-screen flex flex-col">
        <Header title="Body Measurements" subtitle="Track your fitness progress" icon={null} />
        <main className="w-full max-w-full sm:max-w-2xl md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto p-2 sm:p-6 md:p-12 flex flex-col gap-8 my-8 md:my-16 rounded-2xl sm:rounded-3xl bg-white/5 shadow-2xl backdrop-blur-md border border-white/10">
          {/* Measurement Trends */}
          <div className="w-full sm:overflow-x-auto">
            <MeasurementTrends measurements={measurements} unitSystem={stats?.weightStats?.unitSystem || 'imperial'} />
          </div>

          {/* Stats Cards, BMI, Body Fat */}
          <div className="mb-2 w-full">
            <MeasurementStats
              stats={stats}
              weightUnit={weightUnit}
              setWeightUnit={() => {}}
              bmi={bmi}
              bmiCategory={bmiCategory}
              height={height}
              setEditingHeight={setEditingHeight}
              editingHeight={editingHeight}
              handleHeightSubmit={handleHeightSubmit}
              gender={gender}
              setEditingGender={setEditingGender}
              editingGender={editingGender}
              handleGenderSubmit={handleGenderSubmit}
              bodyFat={bodyFat}
              bodyFatCategory={bodyFatCategory}
              showToggle={false}
            />
          </div>

          {/* Progress Summary */}
          <div className="w-full sm:overflow-x-auto">
            <MeasurementProgressSummary
              progress={progress}
              weightUnit={weightUnit}
              setWeightUnit={() => {}}
            />
          </div>

          {/* Weight Chart */}
          <div className="w-full sm:overflow-x-auto">
            <MeasurementWeightChart
              measurements={measurements}
              weightUnit={weightUnit}
              setWeightUnit={() => {}}
            />
          </div>

          {/* Export Bar */}
          <div className="w-full sm:overflow-x-auto">
            <MeasurementExportBar measurements={measurements} />
          </div>

          {/* Latest Measurement & History */}
          <div className="w-full sm:overflow-x-auto">
            <MeasurementList
              measurements={measurements}
              latestMeasurement={latestMeasurement}
              onShowProgressPictures={() => setShowProgressPictures(true)}
              onEdit={setEditingMeasurement}
              onSelect={setSelectedMeasurement}
            />
          </div>

          {/* Add Measurement Button */}
          <div className="flex justify-center mt-4">
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full max-w-xs px-6 py-3 bg-yellow-400 hover:bg-yellow-300 rounded-xl text-black font-bold flex items-center justify-center gap-2 text-lg shadow-lg border border-yellow-300 transition-all"
            >
              <FaPlus /> <span className="text-base md:text-lg">Add Measurement</span>
            </button>
          </div>
        </main>

        {/* Modals */}
        <MeasurementForm
          isOpen={isFormOpen}
          measurement={editingMeasurement}
          onSubmit={editingMeasurement ? handleUpdateMeasurement : handleAddMeasurement}
          onClose={() => {
            setShowAddForm(false);
            setEditingMeasurement(null);
          }}
        />
        <MeasurementDetailsModal
          isOpen={isDetailsOpen}
          measurement={selectedMeasurement}
          onClose={() => setSelectedMeasurement(null)}
        />
        <ProgressPicturesModal
          isOpen={isPicturesOpen}
          onClose={() => setShowProgressPictures(false)}
        />
      </div>
    </div>
  );
};

export default MeasurementsPage; 