import React from 'react';
import { User, Coins, ChevronRight } from 'lucide-react';
import './ProfilePage.scss';

const ProfilePage = ({
  profileData,
  stats,
  userPoints,
  activity,
  awards,
  onShowPointsHistory,
  onShowPointsShop,
  onShowProfileSettings,
  onShowSupport
}) => {
  const joinedText = stats?.joinedLabel || 'Участник с ...';
  return (
    <div className="profile-page">
      <header className="profile-page__header">
        <div className="profile-page__user">
          <div className="profile-page__avatar">
            {profileData.photoUrl ? (
              <img src={profileData.photoUrl} alt={profileData.name} />
            ) : (
              <User size={48} />
            )}
          </div>
          <div className="profile-page__info">
            <h1 className="profile-page__name">{profileData.name}</h1>
            <p className="profile-page__joined">{joinedText}</p>
          </div>
        </div>

        <div className="profile-page__stats">
          <div className="profile-page__stat">
            <p className="profile-page__stat-value">#{stats?.rank ?? '-'}</p>
            <p className="profile-page__stat-label">Рейтинг</p>
          </div>
          <div className="profile-page__stat">
            <p className="profile-page__stat-value">{stats?.awards_count ?? 0}</p>
            <p className="profile-page__stat-label">Наград</p>
          </div>
          <div className="profile-page__stat">
            <p className="profile-page__stat-value">{stats?.days_in_community ?? 0}</p>
            <p className="profile-page__stat-label">Дней</p>
          </div>
        </div>
      </header>

      <section className="profile-section">
        <div className="points-card">
          <div className="points-card__content">
            <div>
              <p className="points-card__label">Бонусные очки</p>
              <p className="points-card__value">{userPoints}</p>
            </div>
            <div className="points-card__icon">
              <Coins size={32} />
            </div>
          </div>
          <div className="points-card__actions">
            <button onClick={onShowPointsHistory} className="points-card__button">
              📊 История
            </button>
            <button onClick={onShowPointsShop} className="points-card__button points-card__button--primary">
              🛍️ Магазин
            </button>
          </div>
        </div>
      </section>

      <section className="profile-section">
        <h2 className="profile-section__title">Активность</h2>
        <div className="activity-grid">
          <div className="activity-grid__item">
            <p className="activity-grid__label">Сообщений в чате</p>
            <p className="activity-grid__value">{activity?.messages_count ?? 0}</p>
          </div>
          <div className="activity-grid__item">
            <p className="activity-grid__label">Дней в сообществе</p>
            <p className="activity-grid__value">{activity?.days_in_community ?? 0}</p>
          </div>
          <div className="activity-grid__item">
            <p className="activity-grid__label">Пройдено курсов</p>
            <p className="activity-grid__value">{activity?.completed_courses ?? 0}</p>
          </div>
          <div className="activity-grid__item">
            <p className="activity-grid__label">Испытаний завершено</p>
            <p className="activity-grid__value">{activity?.completed_challenges ?? 0}</p>
          </div>
        </div>
      </section>

      <section className="profile-section">
        <h2 className="profile-section__title">Достижения</h2>
        <div className="achievements-grid">
          {(awards || []).map((item) => (
            <div key={item.id} className="achievements-grid__item">
              <div className="achievements-grid__icon">{item.icon || '🏆'}</div>
              <p className="achievements-grid__label">{item.title}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="profile-section">
        <div className="settings-list">
          <button onClick={onShowProfileSettings} className="settings-list__item">
            <span className="settings-list__title">Настройки профиля</span>
            <ChevronRight size={20} />
          </button>

          <button onClick={onShowSupport} className="settings-list__item">
            <span className="settings-list__title">Поддержка</span>
            <ChevronRight size={20} />
          </button>
        </div>
      </section>
    </div>
  );
};

export default ProfilePage;
