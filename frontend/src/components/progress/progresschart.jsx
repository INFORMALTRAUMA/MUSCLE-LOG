import PropTypes from 'prop-types';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const ProgressChart = ({ data }) => {
  const chartData = {
    labels: data.map(item => item.date),
    datasets: [
      {
        label: 'Weight Lifted (kg)',
        data: data.map(item => item.weight),
        borderColor: '#4a43f9',
        backgroundColor: 'rgba(74, 67, 249, 0.1)',
        tension: 0.3
      },
      {
        label: 'Reps Completed',
        data: data.map(item => item.reps),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.3
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#e2e8f0'
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(226, 232, 240, 0.1)'
        },
        ticks: {
          color: '#e2e8f0'
        }
      },
      y: {
        grid: {
          color: 'rgba(226, 232, 240, 0.1)'
        },
        ticks: {
          color: '#e2e8f0'
        }
      }
    }
  };

  return (
    <div className="bg-dark-card p-4 rounded-lg">
      <Line data={chartData} options={options} />
    </div>
  );
};

ProgressChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.string.isRequired,
      weight: PropTypes.number.isRequired,
      reps: PropTypes.number.isRequired
    })
  ).isRequired
};

export default ProgressChart;