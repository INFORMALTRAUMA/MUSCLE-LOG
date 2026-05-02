import { useEffect, useState } from 'react';
import { FaTimes, FaDumbbell } from 'react-icons/fa';
import api from '../../api/axios';
import CompoundLiftDetailModal from './CompoundLiftDetailModal';

const COLORS = [
  '#8884d8', '#82ca9d', '#ffc658', '#ff7f50', '#a4de6c', '#d0ed57', '#8dd1e1', '#ffbb28', '#ff8042', '#00C49F',
];

const AllCompoundLiftsModal = ({ onClose }) => {
  const [lifts, setLifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedLift, setSelectedLift] = useState(null);

  useEffect(() => {
    const fetchLifts = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await api.get('/compound-lifts/progress/summary');
        setLifts(data.workoutsByLift || []);
      } catch (err) {
        setError('Failed to load compound lifts.');
      } finally {
        setLoading(false);
      }
    };
    fetchLifts();
  }, []);

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 px-2 sm:px-4">
        <div className="bg-[#1e293b] rounded-3xl w-full max-w-2xl p-8 shadow-2xl border-4 border-[#4a43f9] max-h-[90vh] overflow-y-auto relative">
          <button
            className="absolute top-4 right-4 text-gray-400 hover:text-white text-3xl p-2 rounded-full bg-gray-800 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            onClick={onClose}
            aria-label="Close"
          >
            <FaTimes size={28} />
          </button>
          <div className="flex flex-col items-center mb-6">
            <FaDumbbell className="text-3xl text-blue-400 mb-2" />
            <h2 className="text-2xl font-extrabold text-white mb-2">All Compound Lifts</h2>
            <p className="text-gray-400 text-center mb-3 text-lg">Click a lift to view detailed progress and history.</p>
          </div>
          {loading ? (
            <div className="text-gray-400 py-8 text-center">Loading...</div>
          ) : error ? (
            <div className="text-red-400 py-8 text-center">{error}</div>
          ) : lifts.length === 0 ? (
            <div className="text-gray-400 text-center">No compound lift data found.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {lifts.map((lift, idx) => (
                <button
                  key={lift.liftName || idx}
                  className="bg-gray-900 rounded-2xl p-6 flex flex-col items-center shadow-xl border-2 border-gray-800 hover:bg-gray-800 transition-all active:scale-95"
                  onClick={() => setSelectedLift(lift.liftName)}
                >
                  <span className="w-4 h-4 rounded-full mb-2" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  <span className="text-xl font-extrabold text-white mb-2">{lift.liftName}</span>
                  <span className="text-base text-slate-400 mb-1">{lift.count} workouts</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {selectedLift && (
        <CompoundLiftDetailModal liftName={selectedLift} onClose={() => setSelectedLift(null)} />
      )}
    </>
  );
};

export default AllCompoundLiftsModal; 