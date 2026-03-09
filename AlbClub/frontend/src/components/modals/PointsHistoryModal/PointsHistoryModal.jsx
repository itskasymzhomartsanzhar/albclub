import React from 'react';
import BaseModal from '../BaseModal/BaseModal';
import Button from '../../molecules/Button/Button';
import './PointsHistoryModal.scss';

const PointsHistoryModal = ({ isOpen, onClose, userPoints, pointsHistory, onShowShop, onClaimBonus }) => {
  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Бонусные очки"
      headerAction={
        <Button
          variant="primary"
          size="small"
          onClick={() => {
            onClose();
            onShowShop();
          }}
        >
          Магазин
        </Button>
      }
    >
      <div className="points-history-modal">
        <div className="points-history-modal__balance">
          <p className="points-history-modal__balance-label">Ваш баланс</p>
          <p className="points-history-modal__balance-value">{userPoints}</p>
          <p className="points-history-modal__balance-text">бонусных очков</p>
          <Button
            variant="secondary"
            size="small"
            onClick={onClaimBonus}
          >
            Получить ежедневный бонус
          </Button>
        </div>

        <h2 className="points-history-modal__section-title">История начислений</h2>
        <div className="points-history-modal__list">
          {pointsHistory.map(item => (
            <div key={item.id} className="history-item">
              <div className="history-item__info">
                <p className="history-item__description">{item.description}</p>
                <p className="history-item__date">{item.date}</p>
              </div>
              <p className={`history-item__points ${item.type === 'spend' ? 'history-item__points--negative' : 'history-item__points--positive'}`}>
                {item.points}
              </p>
            </div>
          ))}
        </div>
      </div>
    </BaseModal>
  );
};

export default PointsHistoryModal;
