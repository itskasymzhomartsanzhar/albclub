import React from 'react';
import ProgressBar from '../../molecules/ProgressBar/ProgressBar';
import './ChallengeCard.scss';

const ChallengeCard = ({ challenge, onClick }) => {
  return (
    <div onClick={onClick} className="challenge-card">
      <div className="challenge-card__header">
        <div className="challenge-card__info">
          <span className="challenge-card__emoji">{challenge.icon}</span>
          <div>
            <h3 className="challenge-card__name">{challenge.title}</h3>
            <p className="challenge-card__participants">{challenge.participants} участников</p>
          </div>
        </div>
        <div className="challenge-card__days">
          <p className="challenge-card__days-label">Осталось</p>
          <p className="challenge-card__days-value">{challenge.daysLeft} дней</p>
        </div>
      </div>
      <ProgressBar progress={challenge.progress} />
      <p className="challenge-card__hint">Нажмите для отметки дня</p>
    </div>
  );
};

export default ChallengeCard;
