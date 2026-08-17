import React from 'react';

export const Input = ({ label, value, onChange, type = 'text', name, required, placeholder, disabled, icon: Icon, className = '' }) => {
  return (
    <div>
      {label && (
        <label className="block text-sm font-medium text-gray-800" style={{ fontFamily: 'Arial, sans-serif' }}>
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative mt-1">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Icon size={18} />
          </div>
        )}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          disabled={disabled}
          className={`block w-full h-[38px] border border-gray-300 rounded-md ${Icon ? 'pl-10' : 'px-2'} ${disabled ? 'bg-gray-50 text-gray-600 border-gray-200' : 'bg-white'} focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${className}`}
        />
      </div>
    </div>
  );
};

export const Select = ({ label, value, onChange, options, required, placeholder = 'Select', disabled, className = '' }) => {
  return (
    <div>
      {label && (
        <label className="block text-sm font-medium text-gray-800" style={{ fontFamily: 'Arial, sans-serif' }}>
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <select
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className={`mt-1 block w-full h-[38px] border border-gray-300 rounded-md px-2 bg-white ${disabled ? 'bg-gray-50 text-gray-600 border-gray-200' : ''} focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${className}`}
      >
        <option value="">{placeholder}</option>
        {options?.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export const Button = ({ children, onClick, type = 'button', variant = 'primary', className = '' }) => {
  const base = 'h-[38px] px-4 rounded-md border border-gray-300 font-medium text-sm sm:text-base';
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    success: 'bg-green-600 text-white hover:bg-green-700',
    danger: 'text-red-600',
    dangerSolid: 'bg-red-600 text-white hover:bg-red-700',
    cancel: 'bg-gray-300 text-gray-700 hover:bg-gray-400',
    link: 'text-blue-600 mr-2',
    delete: 'text-red-600',
  };

  return (
    <button type={type} onClick={onClick} className={`${base} ${variants[variant] || variants.primary} ${className}`}>
      {children}
    </button>
  );
};
