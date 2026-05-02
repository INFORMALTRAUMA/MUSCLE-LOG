import PropTypes from 'prop-types';
import { FaBolt } from 'react-icons/fa';

const Header = ({ title, subtitle, icon = <FaBolt /> }) => {
  return (
    <header className="flex flex-col items-center mb-6 relative">
      <div className="bg-primary w-12 h-12 rounded-full flex items-center justify-center shadow-md mb-2">
        {icon}
      </div>
      <h1 className="text-2xl font-bold text-white text-center">{title}</h1>
      {subtitle && (
        <p className="text-sm text-gray-400 text-center">{subtitle}</p>
      )}
    </header>
  );
};

Header.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  icon: PropTypes.element
};

export default Header;