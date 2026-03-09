import React from 'react';
import { ChevronLeft, Medal } from 'lucide-react';
import './LeaderboardPage.scss';

const LeaderboardPage = ({ leaderboard, me, onBack }) => {
  const top100 = leaderboard.slice(0, 100);
  const showMe = me && me.rank > 100;

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-page__header">
        <div className="leaderboard-page__header-content">
          <button onClick={onBack} className="leaderboard-page__back">
            <ChevronLeft size={24} />
          </button>
          <h1 className="leaderboard-page__title">Рейтинг сообщества</h1>
        </div>
      </div>

      <div className="leaderboard-page__content">
        <div className="leaderboard">
          {top100.map(user => (
            <div
              key={user.id}
              className={`leaderboard-item ${me?.id === user.id ? 'leaderboard-item--me' : ''}`}
            >
              <div className={`leaderboard-item__rank leaderboard-item__rank--${user.rank}`}>
                {user.rank}
              </div>
              <div className="leaderboard-item__avatar">
                {user.photo_url ? (
                  <img src={user.photo_url} alt={user.first_name} />
                ) : (
                  <span>{(user.first_name || user.last_name || '?').slice(0, 1)}</span>
                )}
              </div>
              <div className="leaderboard-item__info">
                <p className="leaderboard-item__name">{user.first_name || user.last_name || ''}</p>
                <p className="leaderboard-item__stats">{user.points} очков</p>
              </div>
              {user.awards_count > 0 && (
                <div className="leaderboard-item__awards">
                  <Medal size={16} />
                  <span>{user.awards_count}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {showMe && (
        <div className="leaderboard-page__me">
          <div className="leaderboard-item leaderboard-item--me">
            <div className={`leaderboard-item__rank leaderboard-item__rank--${me.rank}`}>
              {me.rank}
            </div>
            <div className="leaderboard-item__avatar">
              {me.photo_url ? (
                <img src={me.photo_url} alt={me.first_name} />
              ) : (
                <span>{(me.first_name || me.last_name || '?').slice(0, 1)}</span>
              )}
            </div>
            <div className="leaderboard-item__info">
              <p className="leaderboard-item__name">{me.first_name || me.last_name || ''}</p>
              <p className="leaderboard-item__stats">{me.points} очков</p>
            </div>
            {me.awards_count > 0 && (
              <div className="leaderboard-item__awards">
                <Medal size={16} />
                <span>{me.awards_count}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaderboardPage;
