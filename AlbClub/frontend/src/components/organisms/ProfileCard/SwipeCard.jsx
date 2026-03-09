import React from 'react';
import ProfileCard from './ProfileCard';

const SwipeCard = ({
  profile,
  variant,
  onLike,
  onSkip,
  onSwipeProgress,
  style,
}) => {
  if (variant === 'next') {
    return (
      <div className="matching-page__card matching-page__card--next" style={style}>
        <ProfileCard
          profile={profile}
          onLike={() => {}}
          onSkip={() => {}}
          showActions={false}
        />
      </div>
    );
  }

  return (
    <div className="matching-page__card matching-page__card--current">
      <ProfileCard
        profile={profile}
        onLike={onLike}
        onSkip={onSkip}
        onSwipeProgress={onSwipeProgress}
        showActions={true}
      />
    </div>
  );
};

export default SwipeCard;
