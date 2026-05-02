import React from 'react';

const FormInput = ({ id, label, type = 'text', value, onChange, required = false, minLength }) => {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium mb-1">
        {label}
      </label>
      <input
        type={type}
        id={id}
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
        className="w-full bg-dark border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
      />
    </div>
  );
};

export default FormInput;
