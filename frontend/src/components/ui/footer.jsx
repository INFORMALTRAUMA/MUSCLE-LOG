import PropTypes from 'prop-types';
import { FaChartLine, FaSignOutAlt } from 'react-icons/fa';

const Footer = ({ onProgressClick, onLogoutClick }) => {
  return (
    <footer className="w-full mt-auto pt-4 pb-2">
      <nav className="flex justify-between items-center text-sm text-primary">
        <button
          onClick={onProgressClick}
          className="flex items-center gap-1 hover:text-white transition-colors"
          aria-label="View progress"
        >
          <FaChartLine />
          <span>Progress</span>
        </button>
        <button
          onClick={onLogoutClick}
          className="flex items-center gap-1 hover:text-white transition-colors"
          aria-label="Logout"
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </nav>
      <p className="text-center text-xs text-gray-500 mt-2">
        © {new Date().getFullYear()} Gym Tracker
      </p>
    </footer>
  );
};

Footer.propTypes = {
  onProgressClick: PropTypes.func.isRequired,
  onLogoutClick: PropTypes.func.isRequired
};

export default Footer;