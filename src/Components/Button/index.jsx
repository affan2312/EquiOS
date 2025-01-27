import React from 'react';

const Button = ({ 
  variant = 'primary', 
  children, 
  onClick, 
  startIcon,
  ...props 
}) => {
  const getBackgroundColor = () => {
    switch (variant) {
      case 'success': return '#28a745';
      case 'danger': return '#dc3545';
      case 'secondary': return '#6c757d';
      default: return '#007bff';
    }
  };

  return (
    <button
      onClick={onClick}
      style={{
        padding: '12px 24px',
        backgroundColor: getBackgroundColor(),
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '1rem',
        fontWeight: '500',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        transition: 'all 0.2s ease',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        ...props.style
      }}
      {...props}
    >
      {startIcon && startIcon}
      {children}
    </button>
  );
};

export default Button; 