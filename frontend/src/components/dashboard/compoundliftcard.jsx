import PropTypes from 'prop-types';

const CompoundLiftCard = ({
  name = 'Unnamed Lift',
  editMode = false,
  onDelete,
  onClick
}) => {
  const displayName = name || 'Unnamed Lift';

  return (
    <button
      type="button"
      className={
        `relative rounded-xl p-4 flex flex-col items-center justify-center min-h-[80px] w-full
        bg-gray-900 shadow-md border border-gray-800
        transition-all duration-150
        hover:-translate-y-1 active:scale-95
        group focus:outline-none focus:ring-2 focus:ring-yellow-400/80`
      }
      onClick={onClick}
      aria-label={`Select compound lift ${displayName}`}
    >
      <span className="text-xl sm:text-base font-display font-semibold text-white text-center tracking-wide relative z-10
        after:content-[''] after:absolute after:left-0 after:bottom-0
        after:h-0.5 after:w-0 after:bg-yellow-400 after:rounded-full after:transition-all after:duration-200
        group-hover:after:w-full group-hover:after:opacity-100">
        {displayName.toUpperCase()}
      </span>
      {editMode && (
        <span
          role="button"
          tabIndex={0}
          className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 rounded-full w-9 h-9 flex items-center justify-center text-white transition-colors shadow-lg cursor-pointer text-lg"
          onClick={e => {
            e.stopPropagation();
            onDelete(displayName);
          }}
          aria-label={`Delete lift ${displayName}`}
          onKeyPress={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation();
              onDelete(displayName);
            }
          }}
        >
          &times;
        </span>
      )}
    </button>
  );
};

CompoundLiftCard.propTypes = {
  name: PropTypes.string,
  editMode: PropTypes.bool,
  onDelete: PropTypes.func.isRequired,
  onClick: PropTypes.func.isRequired,
};

export default CompoundLiftCard; 