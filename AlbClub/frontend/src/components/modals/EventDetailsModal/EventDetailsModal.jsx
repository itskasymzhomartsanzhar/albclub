import React, { useEffect } from 'react';
import { X, Calendar, MapPin, Video, Users } from 'lucide-react';
import Button from '../../molecules/Button/Button';
import './EventDetailsModal.scss';

const EventDetailsModal = ({ isOpen, onClose, event, onJoin }) => {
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

  if (!isOpen || !event) return null;
  const isFull = Number(event.participants) >= Number(event.maxParticipants);
  const isRegistered = event.isRegistered;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">{event.title}</h2>
          <button onClick={onClose} className="modal__close">
            <X size={24} />
          </button>
        </div>

        <div className="event-details">
          <div className="event-details__icon">
            <span>{event.icon}</span>
          </div>

          <div className="event-details__info">
            <div className="event-details__item">
              <Calendar size={20} />
              <span>{event.date} в {event.time}</span>
            </div>

            {event.type === 'online' && (
              <div className="event-details__item">
                <Video size={20} />
                <span>Платформа: {event.platform}</span>
              </div>
            )}
            
            {event.type === 'offline' && (
              <div className="event-details__item">
                <MapPin size={20} />
                <span>{event.city}</span>
              </div>
            )}

            <div className="event-details__item">
              <Users size={20} />
              <span>{event.participants}/{event.maxParticipants} участников</span>
            </div>
          </div>

         

          <Button variant="primary" fullWidth onClick={() => onJoin?.(event)} disabled={isFull || isRegistered}>
            {isRegistered ? 'Вы уже записаны' : isFull ? 'Мест больше нет' : 'Записаться'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EventDetailsModal;
