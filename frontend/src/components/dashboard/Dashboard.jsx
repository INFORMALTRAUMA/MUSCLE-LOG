import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine, faSignOutAlt } from '@fortawesome/free-solid-svg-icons';
import MuscleGrid from './musclegrid';
import AddMuscleForm from './addmuscleform';
import EditMode from './editmode';
import CompoundLiftGrid from './compoundliftgrid';
import CompoundLiftDetailModal from './compoundliftdetailmodal';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [editMode, setEditMode] = useState(false);
  const [muscles, setMuscles] = useState([]);
  const [selectedLift, setSelectedLift] = useState(null);

  // Compound lifts state (local, like muscles)
  const [lifts, setLifts] = useState([
    { name: "Bench Press", _id: "bench-press" },
    { name: "Squat", _id: "squat" },
    { name: "Deadlift", _id: "deadlift" },
    { name: "Overhead Press", _id: "overhead-press" },
    { name: "Barbell Row", _id: "barbell-row" }
  ]);

  // Auth context
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading || !user) return;
    const fetchLifts = async () => {
      // setLiftsLoading(true);
      // setLiftsError('');
      try {
        // const { data } = await api.get('/compound-lifts');
        // setCompoundLifts(data);
      } catch (err) {
        // setLiftsError('Failed to load compound lifts.');
      } finally {
        // setLiftsLoading(false);
      }
    };
    fetchLifts();
  }, [authLoading, user]);

  const handleAddMuscle = (newMuscle) => {
    if (!muscles.some(m => m.toLowerCase() === newMuscle.toLowerCase())) {
      setMuscles([...muscles, newMuscle]);
    }
  };

  const handleDeleteMuscle = (muscleToDelete) => {
    setMuscles(muscles.filter(m => m !== muscleToDelete));
  };

  // Add lift handler (no restrictions)
  const handleAddLift = (newLift) => {
    // Generate a simple slug for _id
    const slug = newLift.toLowerCase().replace(/ /g, '-');
    setLifts([...lifts, { name: newLift, _id: slug }]);
  };

  // Delete lift handler
  const handleDeleteLift = (liftToDelete) => {
    setLifts(lifts.filter(l => l.name !== liftToDelete));
  };

  // Click handler (optional: could open modal or details)
  const handleLiftClick = (lift) => {
    setSelectedLift(lift);
  };

  if (authLoading) {
    return (
      <main className="min-h-screen bg-[#12182b] text-white flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400 mb-4"></div>
          <span className="text-yellow-300 font-semibold text-lg">Loading...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#12182b] text-white p-6 flex flex-col items-center">
      <div className="max-w-md w-full flex-grow flex flex-col items-center">
        <h1 className="text-4xl font-extrabold text-center mb-1 select-none">
          Gym Training<br />Dashboard
        </h1>
        <p className="text-sm text-gray-400 mb-6 text-center select-none">
          Manual Muscle Entry
        </p>

        {editMode && <AddMuscleForm onAddMuscle={handleAddMuscle} />}

        <MuscleGrid 
          muscles={muscles} 
          editMode={editMode} 
          onDeleteMuscle={handleDeleteMuscle} 
        />

        <EditMode editMode={editMode} setEditMode={setEditMode} />

        {/* Compound Lifts Section (rewritten) */}
        <div className="w-full mt-8">
          <h2 className="text-xl font-bold mb-2 text-yellow-400 flex items-center justify-between">
            Compound Lifts
            <a
              href="/compound-lift-progress"
              className="ml-4 px-4 py-2 rounded-full bg-yellow-400 text-black font-bold text-sm hover:bg-yellow-300 transition-colors"
            >
              View Progress
            </a>
          </h2>
          <CompoundLiftGrid
            lifts={lifts}
            editMode={editMode}
            onDeleteLift={handleDeleteLift}
            onLiftClick={handleLiftClick}
            onAddLift={editMode ? handleAddLift : undefined}
            loading={false}
            error={''}
          />
        </div>

        {selectedLift && (
          <CompoundLiftDetailModal lift={selectedLift} onClose={() => setSelectedLift(null)} />
        )}

        <nav className="w-full flex justify-between text-sm font-medium text-[#7a7de3] mt-auto">
          <a href="#" className="flex items-center gap-1 hover:text-[#a3a6ff] transition-colors">
            <FontAwesomeIcon icon={faChartLine} />
            <span>Progress</span>
          </a>
          <a href="#" className="flex items-center gap-1 hover:text-white transition-colors">
            <FontAwesomeIcon icon={faSignOutAlt} />
            <span>Logout</span>
          </a>
        </nav>
      </div>
    </main>
  );
};

export default Dashboard; 