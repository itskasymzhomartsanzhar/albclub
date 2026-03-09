import React from 'react';
import './Badge.scss';

const Badge = ({ children, variant = 'gray', className = '' }) => {
  return (
    <span className={`badge badge--${variant} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
