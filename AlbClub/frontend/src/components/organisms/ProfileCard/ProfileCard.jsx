import React, { useEffect, useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import Badge from '../../molecules/Badge/Badge';
import Tag from '../../molecules/Tag/Tag';
import './ProfileCard.scss';

const ProfileCard = ({ profile, onLike, onSkip, onSwipeProgress, showActions = true }) => {
  const startRef = useRef({ x: 0, y: 0 });
  const gestureRef = useRef(null);
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [dismissing, setDismissing] = useState(false);
  const animationDuration = 220;
  const threshold = 90;
  const likeProgress = Math.min(Math.max(drag.x / 120, 0), 1);

  const handleTouchStart = (event) => {
    event.stopPropagation();
    const touch = event.touches[0];
    startRef.current = { x: touch.clientX, y: touch.clientY };
    gestureRef.current = null;
    setDrag({ x: 0, y: 0, active: true });
  };

  const handleTouchMove = (event) => {
    event.stopPropagation();
    if (!drag.active) return;
    const touch = event.touches[0];
    const dx = touch.clientX - startRef.current.x;
    const dy = touch.clientY - startRef.current.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (!gestureRef.current && (absX > 6 || absY > 6)) {
      if (absX > absY * 1.2) {
        gestureRef.current = 'horizontal';
      } else if (absY > absX * 1.2) {
        gestureRef.current = 'vertical';
      }
    }
    if (gestureRef.current === 'vertical') {
      setDrag({ x: 0, y: 0, active: false });
      if (onSwipeProgress) onSwipeProgress(0);
      return;
    }
    if (!gestureRef.current) return;
    event.preventDefault();
    if (onSwipeProgress) {
      const progress = Math.min(Math.abs(dx) / 120, 1);
      onSwipeProgress(progress);
    }
    setDrag({ x: dx, y: dy, active: true });
  };

  const resetDrag = () => {
    setDrag({ x: 0, y: 0, active: false });
    setDismissing(false);
    if (onSwipeProgress) onSwipeProgress(0);
  };

  const handleTouchEnd = (event) => {
    event.stopPropagation();
    if (!drag.active) return;
    if (gestureRef.current === 'vertical') {
      resetDrag();
      return;
    }
    if (Math.abs(drag.x) >= threshold && Math.abs(drag.x) > Math.abs(drag.y)) {
      const direction = drag.x > 0 ? 'right' : 'left';
      setDrag({ x: direction === 'right' ? window.innerWidth : -window.innerWidth, y: drag.y, active: false });
      setDismissing(true);
      setTimeout(() => {
        if (direction === 'right') onLike();
        else onSkip();
        resetDrag();
      }, animationDuration);
      return;
    }
    resetDrag();
  };

  useEffect(() => {
    if (!dismissing) resetDrag();
  }, [profile.id]);

  const rotation = Math.max(Math.min(drag.x / 12, 12), -12);

  return (
    <div
      className={`profile-card ${drag.active ? 'profile-card--dragging' : ''}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      style={{
        transform: `translate(${drag.x}px, ${drag.y * 0.2}px) rotate(${rotation}deg)`,
        transitionDuration: dismissing ? `${animationDuration}ms` : undefined,
      }}
    >
      <div className="profile-card__photo">
        {profile.photo_url ? (
          <img src={profile.photo_url} alt={profile.name} />
        ) : (
          <span>{(profile.name || '?').slice(0, 1)}</span>
        )}
        <div
          className="profile-card__stamp profile-card__stamp--like"
          style={{ opacity: likeProgress, transform: `scale(${0.8 + likeProgress * 0.4})` }}
        >
          <Heart size={40} />
        </div>
      </div>

      <div className="profile-card__content">
        <div className="profile-card__header">
          <div>
            <h2 className="profile-card__name">
              {profile.name}, {profile.age}
            </h2>
            <p className="profile-card__location">{profile.city || profile.city_name}</p>
          </div>
        </div>

        <p className="profile-card__bio">{profile.bio}</p>

        <div className="profile-card__section">
          <p className="profile-card__label">Ищет</p>
          <p className="profile-card__value">{profile.lookingFor || profile.looking_for}</p>
        </div>

        <div className="profile-card__tags">
          {(profile.interests || []).map((interest, idx) => (
            <Tag key={idx}>{interest}</Tag>
          ))}
        </div>

        {showActions && (
          <div className="profile-card__actions" />
        )}
      </div>
    </div>
  );
};

export default ProfileCard;
