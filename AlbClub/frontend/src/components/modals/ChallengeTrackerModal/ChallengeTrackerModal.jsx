import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import Button from '../../molecules/Button/Button';
import './ChallengeTrackerModal.scss';

const ChallengeTrackerModal = ({ isOpen, onClose, challenge, trackerDays, onToggleDay, startDate, endDate }) => {
  // Блокировка прокрутки при открытой модалке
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

  const dayKeys = Object.keys(trackerDays);
  const totalDays = dayKeys.length;
  const completedDays = Object.values(trackerDays).filter(v => v).length;
  const progress = totalDays ? Math.round((completedDays / totalDays) * 100) : 0;

  const toDate = (value) => (value ? new Date(`${value}T00:00:00`) : null);
  const toDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const todayKey = toDateKey(new Date());
  const isInRange = (dateKey) => Object.prototype.hasOwnProperty.call(trackerDays, dateKey);

  const getMonthAnchor = () => {
    if (!startDate) return new Date();
    const start = toDate(startDate);
    const end = toDate(endDate);
    const today = new Date();
    if (start && end && today >= start && today <= end) return today;
    return start || today;
  };

  const buildMonthDays = () => {
    const anchor = getMonthAnchor();
    const year = anchor.getFullYear();
    const month = anchor.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();
    const result = [];
    for (let day = 1; day <= lastDay; day += 1) {
      const date = new Date(year, month, day);
      result.push(toDateKey(date));
    }
    return result;
  };

  const formatDayLabel = (value) => {
    if (value.includes('-')) {
      return new Date(`${value}T00:00:00`).getDate();
    }
    return value;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">Трекер испытания</h2>
          <button onClick={onClose} className="modal__close">
            <X size={24} />
          </button>
        </div>

        <div className="challenge-tracker">
          <div className="challenge-tracker__info">
            <div className="challenge-tracker__header">
              <span className="challenge-tracker__icon">{challenge?.icon}</span>
              <div className="challenge-tracker__text">
                <h3 className="challenge-tracker__title">{challenge?.title}</h3>
                <p className="challenge-tracker__subtitle">Отмечайте выполненные дни</p>
              </div>
            </div>
            <div className="challenge-tracker__stats">
              <span className="challenge-tracker__progress">Прогресс: {completedDays}/{totalDays || 0}</span>
              <span className="challenge-tracker__percent">{progress}%</span>
            </div>
          </div>

          <div className="challenge-tracker__grid">
            {buildMonthDays().map(day => {
              const disabled = !isInRange(day) || day !== todayKey;
              return (
              <button
                key={day}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!disabled) onToggleDay(day);
                }}
                className={`challenge-tracker__day ${trackerDays[day] ? 'challenge-tracker__day--completed' : ''}`}
                disabled={disabled}
              >
                {trackerDays[day] ? (
                  <svg className="challenge-tracker__check" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M5 10.5l3.5 3.5L15 7.5" />
                  </svg>
                ) : formatDayLabel(day)}
              </button>
            )})}
          </div>

          <Button variant="primary" fullWidth onClick={onClose}>
            Сохранить прогресс
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChallengeTrackerModal;
