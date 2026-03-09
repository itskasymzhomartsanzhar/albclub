import React from 'react';
import { Bell, Flame, Trophy, Target } from 'lucide-react';
import StatCard from '../../components/molecules/StatCard/StatCard';
import ChallengeCard from '../../components/organisms/ChallengeCard/ChallengeCard';
import EventCard from '../../components/organisms/EventCard/EventCard';
import './HomePage.scss';

const HomePage = ({
  onShowNotifications,
  onShowSubscriptionModal,
  onShowChallengeTracker,
  onShowEventDetails,
  onShowAllEvents,
  onShowFullLeaderboard,
  unreadNotifications,
  challenges,
  events,
  leaderboard
}) => {
  const sortedEvents = [...events].sort((a, b) => {
    const aDate = a.dateISO ? new Date(`${a.dateISO}T${a.time || '00:00'}`) : new Date(0);
    const bDate = b.dateISO ? new Date(`${b.dateISO}T${b.time || '00:00'}`) : new Date(0);
    return aDate - bDate;
  });
  const nearestEvents = sortedEvents.slice(0, 5);

  return (
    <div className="home-page">
      <header className="home-header">
        <div className="home-header__top">
          <div className="home-header__info">
            <h1 className="home-header__title">Добро пожаловать!</h1>
            <p className="home-header__subtitle">Ваш путь к лучшей версии себя</p>
          </div>
          <button onClick={onShowNotifications} className="home-header__notifications">
            <Bell size={24} />
            {unreadNotifications > 0 && (
              <span className="home-header__badge">{unreadNotifications}</span>
            )}
          </button>
        </div>

        <div className="home-subscription">
          <div className="home-subscription__info">
            <p className="home-subscription__label">Подписка активна</p>
            <p className="home-subscription__text">Следующее списание: <br/> 15 февраля</p>
          </div>
          <button onClick={onShowSubscriptionModal} className="home-subscription__button">
            Управление
          </button>
        </div>
      </header>

      <section className="home-section">
        <h2 className="home-section__title">Ваша статистика</h2>
        <div className="home-stats">
          <StatCard icon={<Flame size={32} />} value="15" label="Дней подряд" iconColor="orange" />
          <StatCard icon={<Trophy size={32} />} value="8" label="Наград" iconColor="yellow" />
          <StatCard icon={<Target size={32} />} value="3" label="Испытания" iconColor="blue" />
        </div>
      </section>

      <section className="home-section">
        <h2 className="home-section__title">Текущие испытания</h2>
        <div className="home-events">
          {challenges.map((challenge) => (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              onClick={() => onShowChallengeTracker(challenge)}
            />
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="home-section__header">
          <h2 className="home-section__title">Мероприятия</h2>
          <button onClick={onShowAllEvents} className="home-section__link">Все →</button>
        </div>
        <div className="home-events">
          {nearestEvents.map(event => (
            <EventCard key={event.id} event={event} onClick={() => onShowEventDetails(event)} />
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="home-section__header">
          <h2 className="home-section__title">Лидеры сообщества</h2>
          <button onClick={onShowFullLeaderboard} className="home-section__link">
            Весь рейтинг →
          </button>
        </div>
        <div className="home-leaders">
          {leaderboard.slice(0, 3).map(user => (
            <div key={user.id} className="home-leader">
              <div className="home-leader__avatar">
                {user.photo_url ? (
                  <img src={user.photo_url} alt={user.first_name} />
                ) : (
                  <span>{(user.first_name || user.last_name || '?').slice(0, 1)}</span>
                )}
              </div>
              <p className="home-leader__name">{user.first_name || user.last_name || ''}</p>
              <p className="home-leader__points">{user.points}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
