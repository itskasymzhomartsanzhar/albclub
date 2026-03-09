import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import './NotificationsPanel.scss';

const NotificationsPanel = ({ isOpen, onClose, notifications, onMarkRead }) => {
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

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="notifications-panel" onClick={e => e.stopPropagation()}>
        <div className="notifications-panel__header">
          <h2 className="notifications-panel__title">Уведомления</h2>
          <button onClick={onClose} className="notifications-panel__close">
            <X size={24} />
          </button>
        </div>
        <div className="notifications-panel__list">
          {notifications.map((notif) => (
            <button
              key={notif.id}
              className={`notification ${notif.unread ? 'notification--unread' : ''}`}
              onClick={() => onMarkRead?.(notif)}
            >
              <p className="notification__title">{notif.title}</p>
              <p className="notification__text">{notif.message}</p>
              <p className="notification__time">{notif.time}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPanel;
