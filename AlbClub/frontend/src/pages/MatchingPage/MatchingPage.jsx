import React, { useState } from 'react';
import { User, Calendar, Filter, Users } from 'lucide-react';
import SwipeCard from '../../components/organisms/ProfileCard/SwipeCard';
import Button from '../../components/molecules/Button/Button';
import './MatchingPage.scss';

const MatchingPage = ({
  currentProfile,
  profiles,
  onLike,
  onSkip,
  onShowMyProfile,
  onShowAllEvents,
  onShowFilters,
  onShowMatches
}) => {
  const [swipeProgress, setSwipeProgress] = useState(0);
  const nextScale = 0.96 + swipeProgress * 0.04;

  return (
    <div className="matching-page">
      <div className="matching-page__header">
        <h1 className="matching-page__title">Знакомства</h1>
        <div className="matching-page__actions">
          <Button variant="icon" onClick={onShowMyProfile}>
            <User size={20} />
          </Button>
          <Button variant="icon" onClick={onShowMatches}>
            <Users size={20} />
          </Button>
          <Button variant="icon" onClick={onShowAllEvents}>
            <Calendar size={20} />
          </Button>
          <Button variant="icon" onClick={onShowFilters}>
            <Filter size={20} />
          </Button>
        </div>
      </div>

      <div className="matching-page__stack">
        {currentProfile + 1 < profiles.length && (
          <SwipeCard
            profile={profiles[currentProfile + 1]}
            variant="next"
            style={{ transform: `scale(${nextScale})` }}
          />
        )}
        {currentProfile < profiles.length && (
          <SwipeCard
            key={profiles[currentProfile]?.id}
            profile={profiles[currentProfile]}
            variant="current"
            onLike={onLike}
            onSkip={onSkip}
            onSwipeProgress={setSwipeProgress}
          />
        )}
      </div>
      {profiles.length === 0 && (
        <div className="matching-page__empty">Нет анкет по выбранным фильтрам</div>
      )}
    </div>
  );
};

export default MatchingPage;
