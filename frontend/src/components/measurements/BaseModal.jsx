import React from 'react';
import PropTypes from 'prop-types';
import { FaTimes } from 'react-icons/fa';

const BaseModal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-3xl' }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" tabIndex={-1}>
      <div className={`bg-secondary rounded-2xl shadow-2xl border border-gray-800 w-full ${maxWidth} max-h-[90vh] flex flex-col relative`}>
        <div className="flex justify-between items-center p-6 border-b border-gray-700 sticky top-0 bg-secondary z-10 rounded-t-2xl">
          <h2 className="text-xl md:text-2xl font-bold text-white whitespace-nowrap overflow-hidden text-ellipsis max-w-full">{title}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            aria-label="Close modal"
            tabIndex={0}
          >
            <FaTimes className="text-gray-400 text-xl" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1 min-h-0">{children}</div>
      </div>
    </div>
  );
};

BaseModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.node.isRequired,
  children: PropTypes.node.isRequired,
  maxWidth: PropTypes.string,
};

export default BaseModal; 