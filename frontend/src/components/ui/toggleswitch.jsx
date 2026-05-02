import PropTypes from 'prop-types';

const ToggleSwitch = ({ 
  label, 
  checked = false, 
  onChange, 
  id,
  className = ''
}) => {
  const toggleId = id || `toggle-${Math.random().toString(36).substr(2, 9)}`;
  
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <label 
        htmlFor={toggleId} 
        className="text-sm font-medium text-gray-300 cursor-pointer select-none"
      >
        {label}
      </label>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        id={toggleId}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
          checked ? 'bg-primary' : 'bg-gray-600'
        }`}
        aria-label={`${label} toggle`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
            checked ? 'translate-x-5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
};

ToggleSwitch.propTypes = {
  label: PropTypes.string.isRequired,
  checked: PropTypes.bool,
  onChange: PropTypes.func.isRequired,
  id: PropTypes.string,
  className: PropTypes.string
};

export default ToggleSwitch;