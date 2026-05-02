import { useState, useEffect } from 'react';
import { FaCalendar, FaClock, FaPlay, FaStop, FaTimes, FaTrash, FaEye, FaDownload, FaFilePdf } from 'react-icons/fa';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const WorkoutHistoryModal = ({ onClose }) => {
  const { user } = useAuth();
  const [workoutHistory, setWorkoutHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState(null);
  const [showSessionDetails, setShowSessionDetails] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchWorkoutHistory();
  }, [user]);

  const fetchWorkoutHistory = async () => {
    try {
      setLoading(true);
      const response = await api.get('/workout-history');
      setWorkoutHistory(response.data.workoutHistory || response.data);
    } catch (error) {
      console.error('Error fetching workout history:', error);
      toast.error('Failed to load workout history');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSession = async (sessionId) => {
    if (!window.confirm('Are you sure you want to delete this workout session?')) {
      return;
    }

    try {
      await api.delete(`/workout-history/${sessionId}`);
      toast.success('Workout session deleted');
      fetchWorkoutHistory();
    } catch (error) {
      console.error('Error deleting workout session:', error);
      toast.error('Failed to delete workout session');
    }
  };

  const handleViewSession = (session) => {
    setSelectedSession(session);
    setShowSessionDetails(true);
  };

  const formatTime = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    }
    return `${minutes}m ${seconds}s`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  const formatTimeOnly = (date) => {
    return new Date(date).toLocaleTimeString();
  };

  const formatDateForExport = (date) => {
    return new Date(date).toISOString().split('T')[0];
  };

  const formatTimeForExport = (date) => {
    return new Date(date).toISOString().split('T')[1].split('.')[0];
  };

  const exportToCSV = () => {
    if (workoutHistory.length === 0) {
      toast.error('No workout history to export');
      return;
    }

    setExporting(true);
    
    try {
      // Create CSV headers
      const headers = [
        'Session Date',
        'Start Time',
        'End Time',
        'Duration (seconds)',
        'Duration (formatted)',
        'Workout Name',
        'Muscle Group',
        'Exercise Name',
        'Set Number',
        'Reps',
        'Weight (lbs)'
      ];

      // Create CSV rows
      const csvRows = [headers.join(',')];

      workoutHistory.forEach(session => {
        if (session.exercises && session.exercises.length > 0) {
          session.exercises.forEach(exercise => {
            if (exercise.sets && exercise.sets.length > 0) {
              exercise.sets.forEach(set => {
                const row = [
                  formatDateForExport(session.sessionDate),
                  formatTimeForExport(session.sessionStartTime),
                  formatTimeForExport(session.sessionEndTime),
                  session.totalDuration,
                  formatTime(session.totalDuration),
                  `"${session.workoutName}"`,
                  `"${session.muscleGroup}"`,
                  `"${exercise.name}"`,
                  set.setNumber,
                  set.reps,
                  set.weight
                ];
                csvRows.push(row.join(','));
              });
            } else {
              // Exercise with no sets
              const row = [
                formatDateForExport(session.sessionDate),
                formatTimeForExport(session.sessionStartTime),
                formatTimeForExport(session.sessionEndTime),
                session.totalDuration,
                formatTime(session.totalDuration),
                `"${session.workoutName}"`,
                `"${session.muscleGroup}"`,
                `"${exercise.name}"`,
                '',
                '',
                ''
              ];
              csvRows.push(row.join(','));
            }
          });
        } else {
          // Session with no exercises
          const row = [
            formatDateForExport(session.sessionDate),
            formatTimeForExport(session.sessionStartTime),
            formatTimeForExport(session.sessionEndTime),
            session.totalDuration,
            formatTime(session.totalDuration),
            `"${session.workoutName}"`,
            `"${session.muscleGroup}"`,
            '',
            '',
            '',
            ''
          ];
          csvRows.push(row.join(','));
        }
      });

      const csvContent = csvRows.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `workout_history_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Workout history exported to CSV successfully!');
    } catch (error) {
      console.error('Error exporting to CSV:', error);
      toast.error('Failed to export workout history');
    } finally {
      setExporting(false);
    }
  };

  const exportToJSON = () => {
    if (workoutHistory.length === 0) {
      toast.error('No workout history to export');
      return;
    }

    setExporting(true);
    
    try {
      // Create a clean export object
      const exportData = {
        exportDate: new Date().toISOString(),
        totalSessions: workoutHistory.length,
        workoutHistory: workoutHistory.map(session => ({
          id: session.id,
          sessionDate: session.sessionDate,
          sessionStartTime: session.sessionStartTime,
          sessionEndTime: session.sessionEndTime,
          totalDuration: session.totalDuration,
          formattedDuration: formatTime(session.totalDuration),
          workoutName: session.workoutName,
          muscleGroup: session.muscleGroup,
          planId: session.planId,
          exercises: session.exercises || [],
          createdAt: session.createdAt,
          updatedAt: session.updatedAt
        }))
      };

      const jsonContent = JSON.stringify(exportData, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `workout_history_${new Date().toISOString().split('T')[0]}.json`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Workout history exported to JSON successfully!');
    } catch (error) {
      console.error('Error exporting to JSON:', error);
      toast.error('Failed to export workout history');
    } finally {
      setExporting(false);
    }
  };

  const exportToPDF = async () => {
    if (workoutHistory.length === 0) {
      toast.error('No workout history to export');
      return;
    }

    setExporting(true);
    
    try {
      // Dynamic import to avoid bundling issues
      const jsPDF = (await import('jspdf')).default;
      const autoTable = (await import('jspdf-autotable')).default;

      const doc = new jsPDF();
      
      // Ensure the document has all necessary methods
      if (!doc.autoTable) {
        doc.autoTable = autoTable;
      }
      
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      let yPosition = 20;

      // Title
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('Workout History Report', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 15;

      // Export date
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 20;

      // Summary statistics
      const totalSessions = workoutHistory.length;
      const totalDuration = workoutHistory.reduce((sum, session) => sum + session.totalDuration, 0);
      const totalSets = workoutHistory.reduce((sum, session) => {
        return sum + (session.exercises || []).reduce((exSum, exercise) => {
          return exSum + (exercise.sets || []).length;
        }, 0);
      }, 0);
      
      const muscleGroups = [...new Set(workoutHistory.map(session => session.muscleGroup))];
      const uniqueExercises = [...new Set(workoutHistory.flatMap(session => 
        (session.exercises || []).map(exercise => exercise.name)
      ))];

      // Summary table
      const summaryData = [
        ['Total Sessions', totalSessions.toString()],
        ['Total Duration', formatTime(totalDuration)],
        ['Total Sets', totalSets.toString()],
        ['Muscle Groups', muscleGroups.length.toString()],
        ['Unique Exercises', uniqueExercises.length.toString()]
      ];

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Summary Statistics', 20, yPosition);
      yPosition += 10;

      // Use autoTable function directly
      autoTable(doc, {
        startY: yPosition,
        head: [['Metric', 'Value']],
        body: summaryData,
        theme: 'grid',
        headStyles: { fillColor: [74, 67, 249], textColor: 255 },
        styles: { fontSize: 10 },
        margin: { left: 20, right: 20 }
      });

      yPosition = doc.lastAutoTable.finalY + 15;

      // Muscle group breakdown
      const muscleGroupStats = {};
      workoutHistory.forEach(session => {
        if (!muscleGroupStats[session.muscleGroup]) {
          muscleGroupStats[session.muscleGroup] = { sessions: 0, duration: 0 };
        }
        muscleGroupStats[session.muscleGroup].sessions++;
        muscleGroupStats[session.muscleGroup].duration += session.totalDuration;
      });

      const muscleGroupData = Object.entries(muscleGroupStats).map(([muscle, stats]) => [
        muscle,
        stats.sessions.toString(),
        formatTime(stats.duration)
      ]);

      if (yPosition > pageHeight - 60) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Muscle Group Breakdown', 20, yPosition);
      yPosition += 10;

      autoTable(doc, {
        startY: yPosition,
        head: [['Muscle Group', 'Sessions', 'Total Duration']],
        body: muscleGroupData,
        theme: 'grid',
        headStyles: { fillColor: [74, 67, 249], textColor: 255 },
        styles: { fontSize: 9 },
        margin: { left: 20, right: 20 }
      });

      yPosition = doc.lastAutoTable.finalY + 15;

      // Recent sessions table
      const recentSessions = workoutHistory.slice(0, 10); // Show last 10 sessions
      const sessionsData = recentSessions.map(session => [
        new Date(session.sessionDate).toLocaleDateString(),
        session.workoutName,
        session.muscleGroup,
        formatTime(session.totalDuration),
        (session.exercises || []).reduce((sum, ex) => sum + (ex.sets || []).length, 0).toString()
      ]);

      if (yPosition > pageHeight - 80) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Recent Workout Sessions', 20, yPosition);
      yPosition += 10;

      autoTable(doc, {
        startY: yPosition,
        head: [['Date', 'Workout', 'Muscle Group', 'Duration', 'Sets']],
        body: sessionsData,
        theme: 'grid',
        headStyles: { fillColor: [74, 67, 249], textColor: 255 },
        styles: { fontSize: 8 },
        margin: { left: 20, right: 20 },
        columnStyles: {
          0: { cellWidth: 20 },
          1: { cellWidth: 40 },
          2: { cellWidth: 30 },
          3: { cellWidth: 20 },
          4: { cellWidth: 15 }
        }
      });

      yPosition = doc.lastAutoTable.finalY + 15;

      // Detailed session information (first 3 sessions)
      const detailedSessions = workoutHistory.slice(0, 3);
      
      detailedSessions.forEach((session, index) => {
        if (yPosition > pageHeight - 100) {
          doc.addPage();
          yPosition = 20;
        }

        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(`Session ${index + 1}: ${session.workoutName}`, 20, yPosition);
        yPosition += 8;

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Date: ${new Date(session.sessionDate).toLocaleDateString()}`, 20, yPosition);
        yPosition += 5;
        doc.text(`Duration: ${formatTime(session.totalDuration)}`, 20, yPosition);
        yPosition += 5;
        doc.text(`Muscle Group: ${session.muscleGroup}`, 20, yPosition);
        yPosition += 10;

        // Exercises table for this session
        if (session.exercises && session.exercises.length > 0) {
          const exerciseData = [];
          session.exercises.forEach(exercise => {
            if (exercise.sets && exercise.sets.length > 0) {
              exercise.sets.forEach(set => {
                exerciseData.push([
                  exercise.name,
                  set.setNumber.toString(),
                  set.reps.toString(),
                  set.weight.toString() + ' lbs'
                ]);
              });
            } else {
              exerciseData.push([exercise.name, '', '', '']);
            }
          });

          autoTable(doc, {
            startY: yPosition,
            head: [['Exercise', 'Set', 'Reps', 'Weight']],
            body: exerciseData,
            theme: 'grid',
            headStyles: { fillColor: [30, 41, 59], textColor: 255 },
            styles: { fontSize: 7 },
            margin: { left: 20, right: 20 },
            columnStyles: {
              0: { cellWidth: 50 },
              1: { cellWidth: 15 },
              2: { cellWidth: 20 },
              3: { cellWidth: 25 }
            }
          });

          yPosition = doc.lastAutoTable.finalY + 15;
        }
      });

      // Footer
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
      }

      // Save the PDF
      doc.save(`workout_history_${new Date().toISOString().split('T')[0]}.pdf`);
      
      toast.success('Workout history exported to PDF successfully!');
    } catch (error) {
      console.error('Error exporting to PDF:', error);
      toast.error('Failed to export workout history to PDF');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center px-2 sm:px-4 bg-black bg-opacity-70">
        <style>{`
          @keyframes fadeInModal { from { opacity: 0; transform: scale(0.98);} to { opacity: 1; transform: none; } }
          .fade-in-modal { animation: fadeInModal 0.5s cubic-bezier(.4,0,.2,1); }
          .mature-heading { font-family: 'Georgia, serif'; letter-spacing: 0.01em; text-shadow: 0 1px 4px #2224, 0 0 1px #fff2; }
          .mature-body { font-family: 'Inter', 'system-ui', 'sans-serif'; }
        `}</style>
        <div className="bg-[#181c23]/95 backdrop-blur-lg rounded-2xl w-full max-w-2xl sm:max-w-4xl p-6 shadow-xl border border-slate-700 fade-in-modal">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-slate-400"></div>
            <span className="ml-4 text-slate-200 text-base font-medium mature-body">Loading workout history...</span>
          </div>
        </div>
      </div>
    );
  }

  if (showSessionDetails && selectedSession) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center px-2 sm:px-4 bg-black bg-opacity-70">
        <div className="relative bg-[#181c23]/95 backdrop-blur-lg rounded-2xl w-full max-w-2xl p-6 sm:p-10 shadow-xl border border-slate-700 fade-in-modal max-h-[90vh] overflow-y-auto">
          <button
            onClick={() => setShowSessionDetails(false)}
            className="absolute top-4 right-4 bg-slate-800/70 hover:bg-slate-700 text-slate-300 hover:text-red-400 rounded-full p-2 shadow focus:outline-none focus:ring-2 focus:ring-slate-400 z-10"
            title="Close"
          >
            <FaTimes size={18} />
          </button>
          <h2 className="text-2xl sm:text-2xl font-bold mb-6 text-center mature-heading">Session details</h2>

          <div className="space-y-4 mb-6 mature-body">
            {/* Session Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-900/70 rounded-lg border border-slate-700">
                <p className="text-slate-400 text-xs font-semibold">Session date</p>
                <p className="text-slate-100 font-semibold text-base">{formatDate(selectedSession.sessionDate)}</p>
              </div>
              <div className="p-4 bg-slate-900/70 rounded-lg border border-slate-700">
                <p className="text-slate-400 text-xs font-semibold">Duration</p>
                <p className="text-slate-100 font-semibold text-base">{formatTime(selectedSession.totalDuration)}</p>
              </div>
              <div className="p-4 bg-slate-900/70 rounded-lg border border-slate-700">
                <p className="text-slate-400 text-xs font-semibold">Start time</p>
                <p className="text-slate-100 font-semibold text-base">{formatTimeOnly(selectedSession.sessionStartTime)}</p>
              </div>
              <div className="p-4 bg-slate-900/70 rounded-lg border border-slate-700">
                <p className="text-slate-400 text-xs font-semibold">End time</p>
                <p className="text-slate-100 font-semibold text-base">{formatTimeOnly(selectedSession.sessionEndTime)}</p>
              </div>
            </div>

            {/* Workout Details */}
            <div className="p-4 bg-slate-900/70 rounded-lg border border-slate-700">
              <p className="text-slate-400 text-xs font-semibold mb-1">Workout</p>
              <p className="text-slate-100 font-bold text-base">{selectedSession.workoutName}</p>
              <p className="text-amber-300 text-xs font-semibold">{selectedSession.muscleGroup}</p>
            </div>

            {/* Exercises */}
            {selectedSession.exercises && selectedSession.exercises.length > 0 && (
              <div className="p-4 bg-slate-900/70 rounded-lg border border-slate-700">
                <p className="text-slate-400 text-xs font-semibold mb-3">Exercises</p>
                <div className="space-y-3">
                  {selectedSession.exercises.map((exercise, index) => (
                    <div key={index} className="border-l-2 border-amber-300 pl-4">
                      <p className="text-slate-100 font-semibold text-base">{exercise.name}</p>
                      {exercise.sets && exercise.sets.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {exercise.sets.map((set, setIndex) => (
                            <div key={setIndex} className="text-slate-400 text-sm">
                              set {set.setNumber}: {set.reps} reps @ {set.weight} lbs
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => setShowSessionDetails(false)}
              className="bg-slate-700 hover:bg-slate-600 text-slate-100 font-semibold py-2 px-8 rounded-full shadow transition-all"
            >
              Back to history
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-2 sm:px-4 bg-black bg-opacity-70">
      <style>{`
        @keyframes fadeInModal { from { opacity: 0; transform: scale(0.98);} to { opacity: 1; transform: none; } }
        .fade-in-modal { animation: fadeInModal 0.5s cubic-bezier(.4,0,.2,1); }
        .mature-heading { font-family: 'Georgia, serif'; letter-spacing: 0.01em; text-shadow: 0 1px 4px #2224, 0 0 1px #fff2; }
        .mature-body { font-family: 'Inter', 'system-ui', 'sans-serif'; }
      `}</style>
      <div className="relative bg-[#181c23]/95 backdrop-blur-lg rounded-2xl w-full max-w-md sm:max-w-2xl p-3 sm:p-8 shadow-xl border border-slate-700 fade-in-modal max-h-[90vh] overflow-y-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
        <button
          onClick={onClose}
          className="sticky top-4 right-4 float-right z-10 bg-slate-800/70 hover:bg-slate-700 text-slate-300 hover:text-red-400 rounded-full p-2 shadow focus:outline-none focus:ring-2 focus:ring-slate-400"
          title="Close"
          style={{ position: 'absolute', top: 16, right: 16 }}
        >
          <FaTimes size={22} />
        </button>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4 border-b border-slate-700 pb-4">
          <h2 className="text-2xl sm:text-2xl font-bold mature-heading">Workout history</h2>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Export Buttons */}
            {workoutHistory.length > 0 && (
              <div className="flex gap-2">
                <button
                  onClick={exportToCSV}
                  disabled={exporting}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 rounded-full text-slate-100 text-xs font-semibold shadow transition-all flex items-center gap-2"
                  title="Export to CSV"
                >
                  <FaDownload size={14} className="text-slate-300" />
                  {exporting ? 'Exporting...' : 'CSV'}
                </button>
                <button
                  onClick={exportToJSON}
                  disabled={exporting}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 rounded-full text-slate-100 text-xs font-semibold shadow transition-all flex items-center gap-2"
                  title="Export to JSON"
                >
                  <FaDownload size={14} className="text-slate-300" />
                  {exporting ? 'Exporting...' : 'JSON'}
                </button>
                <button
                  onClick={exportToPDF}
                  disabled={exporting}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 rounded-full text-slate-100 text-xs font-semibold shadow transition-all flex items-center gap-2"
                  title="Export to PDF"
                >
                  <FaFilePdf size={14} className="text-slate-300" />
                  {exporting ? 'Exporting...' : 'PDF'}
                </button>
              </div>
            )}
          </div>
        </div>
        {workoutHistory.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400 text-base font-semibold">No workout sessions found</p>
            <p className="text-slate-500 text-xs mt-2">Complete your first workout to see it here.</p>
          </div>
        ) : (
          <div className="space-y-8 mature-body">
            {workoutHistory.map((session, idx) => (
              <div key={session.id} className="bg-slate-900/70 rounded-xl p-5 border border-slate-700 shadow hover:shadow-lg transition-all fade-in-modal">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-3 gap-2">
                  <div>
                    <h3 className="text-slate-100 font-bold text-base mature-heading">{session.workoutName}</h3>
                    <p className="text-amber-300 text-xs font-semibold">{session.muscleGroup}</p>
                  </div>
                  <div className="flex gap-2 mt-2 sm:mt-0">
                    <button
                      onClick={() => handleViewSession(session)}
                      className="p-2 bg-slate-800 hover:bg-slate-700 rounded-full text-slate-300 hover:text-blue-400 shadow transition-all focus:outline-none focus:ring-2 focus:ring-blue-200"
                      title="View details"
                    >
                      <FaEye size={15} />
                    </button>
                    <button
                      onClick={() => handleDeleteSession(session.id)}
                      className="p-2 bg-slate-800 hover:bg-slate-700 rounded-full text-slate-300 hover:text-red-400 shadow transition-all focus:outline-none focus:ring-2 focus:ring-red-200"
                      title="Delete session"
                    >
                      <FaTrash size={15} />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs mt-2">
                  <div className="flex items-center gap-2">
                    <FaCalendar className="text-slate-400" />
                    <span className="text-slate-300 font-medium">{formatDate(session.sessionDate)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaClock className="text-slate-400" />
                    <span className="text-slate-300 font-medium">{formatTime(session.totalDuration)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaPlay className="text-slate-400" />
                    <span className="text-slate-300 font-medium">{formatTimeOnly(session.sessionStartTime)}</span>
                  </div>
                </div>
                {idx !== workoutHistory.length - 1 && (
                  <div className="border-t border-slate-800 mt-5 pt-5" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkoutHistoryModal; 