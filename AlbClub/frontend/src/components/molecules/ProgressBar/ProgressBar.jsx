import React from 'react';
import './ProgressBar.scss';

const ProgressBar = ({ progress, small = false, className = '' }) => {
  return (
    <div className={`progress ${small ? 'progress--small' : ''} ${className}`}>
      <div className="progress__fill" style={{ width: `${progress}%` }} />
    </div>
  );
};

export default ProgressBar;
