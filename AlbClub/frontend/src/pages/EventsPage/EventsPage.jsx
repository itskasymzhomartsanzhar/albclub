import React, { useEffect, useState } from 'react';
import { ChevronLeft, Plus } from 'lucide-react';
import './EventsPage.scss';

const EventsPage = ({ events, onBack, onEventClick }) => {
  const [visibleCount, setVisibleCount] = useState(events.length > 100 ? 50 : events.length);

  useEffect(() => {
    setVisibleCount(events.length > 100 ? 50 : events.length);
  }, [events]);

  const visibleEvents = events.slice(0, visibleCount);
  const canLoadMore = events.length > visibleCount;

  return (
    <div className="events-page">
      <div className="events-page__header">
        <div className="events-page__header-content">
          <button onClick={onBack} className="events-page__back">
            <ChevronLeft size={24} />
          </button>
          <h1 className="events-page__title">Все мероприятия</h1>
        </div>
    {/*<button className="events-page__add">
          <Plus size={20} />
        </button>*/} 
      </div>

      <div className="events-page__content">
        <div className="events-list">
          {visibleEvents.map(event => (
            <div key={event.id} onClick={() => onEventClick(event)} className="event-card">
              <div className="event-card__icon">
                <span>{event.icon}</span>
              </div>
              <div className="event-card__info">
                <h3 className="event-card__title">{event.title}</h3>
                <p className="event-card__meta">{event.date} • {event.type === 'offline' ? event.city : 'Онлайн'}</p>
              </div>
              <div className="event-card__participants">
                <p className="event-card__count">{event.participants}/{event.maxParticipants}</p>
                <p className="event-card__label">мест</p>
              </div>
            </div>
          ))}
        </div>
        {canLoadMore && (
          <button
            className="events-page__load"
            onClick={() => setVisibleCount((prev) => Math.min(prev + 50, events.length))}
          >
            Показать еще
          </button>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
