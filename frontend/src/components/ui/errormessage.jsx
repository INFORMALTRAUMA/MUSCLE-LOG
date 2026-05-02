import React from 'react';

const ErrorMessage = ({ message }) => {
  if (!message) return null;

  return (
    <div className="mb-4 p-2 bg-red-600 text-white rounded text-sm">
      {message}
    </div>
  );
};

export default ErrorMessage;
