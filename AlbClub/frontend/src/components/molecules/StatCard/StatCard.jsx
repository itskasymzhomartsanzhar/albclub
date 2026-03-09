import React from 'react';
import './StatCard.scss';

const StatCard = ({ icon, value, label, iconColor = 'blue' }) => {
  return (
    <div className="stat-card">
      <div className={`stat-card__icon stat-card__icon--${iconColor}`}>
        {icon}
      </div>
      <p className="stat-card__value">{value}</p>
      <p className="stat-card__label">{label}</p>
    </div>
  );
};

export default StatCard;
