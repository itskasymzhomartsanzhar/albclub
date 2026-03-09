import React from 'react';
import './EventCard.scss';

const EventCard = ({ event, onClick }) => {
  return (
    <div onClick={onClick} className="event-card">
      <div className="event-card__icon">
        <span>{event.icon}</span>
      </div>
      <div className="event-card__info">
        <h3 className="event-card__title">{event.title}</h3>
        <p className="event-card__meta">
          {event.date} • {event.type === 'offline' ? event.city : 'Онлайн'}
        </p>
      </div>
      <div className="event-card__participants">
        <p className="event-card__count">
          {event.participants}/{event.maxParticipants}
        </p>
        <p className="event-card__label">мест</p>
      </div>
    </div>
  );
};

export default EventCard;
