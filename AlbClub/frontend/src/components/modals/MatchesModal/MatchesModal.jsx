import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import './MatchesModal.scss';

const MatchesModal = ({ isOpen, onClose, matches, onMessage }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">Мэтчи</h2>
          <button onClick={onClose} className="modal__close">
            <X size={24} />
          </button>
        </div>
        <div className="matches-modal">
          {matches.length === 0 && (
            <div className="matches-modal__empty">Пока нет мэтчей</div>
          )}
          {matches.map((profile) => (
            <button
              key={profile.id}
              className="matches-modal__item"
              onClick={() => onMessage(profile)}
            >
              <div className="matches-modal__avatar">
                {profile.photo_url ? (
                  <img src={profile.photo_url} alt={profile.name} />
                ) : (
                  <span>{(profile.name || '?').slice(0, 1)}</span>
                )}
              </div>
              <div className="matches-modal__info">
                <p className="matches-modal__name">{profile.name}</p>
                <p className="matches-modal__meta">{profile.city || profile.city_name}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MatchesModal;
