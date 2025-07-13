import React from 'react';

const FormField = ({ 
  label, 
  name, 
  type = 'text', 
  required = false, 
  placeholder = '',
  value = '',
  onChange,
  error = '',
  disabled = false,
  options = [],
  rows = 3,
  style = {}
}) => {
  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    border: error ? '1px solid #ef4444' : '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    backgroundColor: disabled ? '#f9fafb' : 'white',
    color: disabled ? '#6b7280' : '#374151',
    transition: 'all 0.2s ease',
    outline: 'none',
    ...style
  };

  const handleFocus = (e) => {
    e.target.style.borderColor = '#3b82f6';
    e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
  };

  const handleBlur = (e) => {
    e.target.style.borderColor = error ? '#ef4444' : '#d1d5db';
    e.target.style.boxShadow = 'none';
  };

  const renderInput = () => {
    switch (type) {
      case 'textarea':
        return (
          <textarea
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            rows={rows}
            style={{
              ...inputStyle,
              resize: 'vertical',
              minHeight: `${rows * 20}px`,
              fontFamily: 'inherit'
            }}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
        );
      
      case 'select':
        return (
          <select
            name={name}
            value={value}
            onChange={onChange}
            disabled={disabled}
            style={{
              ...inputStyle,
              cursor: disabled ? 'not-allowed' : 'pointer'
            }}
            onFocus={handleFocus}
            onBlur={handleBlur}
          >
            <option value="">{placeholder || 'Select an option'}</option>
            {options.map((option, index) => (
              <option key={index} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
      
      default:
        return (
          <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            style={inputStyle}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
        );
    }
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={{
        display: 'block',
        marginBottom: '6px',
        fontWeight: '500',
        color: '#374151',
        fontSize: '14px'
      }}>
        {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
      </label>
      {renderInput()}
      {error && (
        <p style={{
          margin: '4px 0 0 0',
          fontSize: '12px',
          color: '#ef4444'
        }}>
          {error}
        </p>
      )}
    </div>
  );
};

export default FormField; 