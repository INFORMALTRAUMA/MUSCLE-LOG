import React from 'react';

const Button = ({ type = 'button', disabled = false, children, ...props }) => {
  return (
    <button
      type={type}
      disabled={disabled}
      {...props}
      className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-2 px-4 rounded-md transition-colors disabled:opacity-50"
    >
      {children}
    </button>
  );
};

export default Button;
