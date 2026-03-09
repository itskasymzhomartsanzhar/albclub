import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import Button from '../../molecules/Button/Button';
import './SubscriptionModal.scss';

const SubscriptionModal = ({ isOpen, onClose, onRenew, isRenewing }) => {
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
      <div className="subscription-modal" onClick={e => e.stopPropagation()}>
        <div className="subscription-modal__header">
          <h2 className="subscription-modal__title">Управление подпиской</h2>
          <button onClick={onClose} className="subscription-modal__close">
            <X size={24} />
          </button>
        </div>

        <div className="subscription-modal__info">
          <p className="subscription-modal__label">Текущий план</p>
          <p className="subscription-modal__plan">Premium</p>
          <p className="subscription-modal__next">Следующее списание: 15 февраля 2025</p>
        </div>

        <div className="subscription-modal__actions">
          <Button
            variant="primary"
            fullWidth
            onClick={onRenew}
            disabled={!!isRenewing}
          >
            {isRenewing ? 'Продление...' : 'Продлить подписку'}
          </Button>
          <Button variant="secondary" fullWidth onClick={onClose}>
            Изменить план
          </Button>
          <Button variant="danger" fullWidth onClick={onClose}>
            Отменить подписку
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionModal;
