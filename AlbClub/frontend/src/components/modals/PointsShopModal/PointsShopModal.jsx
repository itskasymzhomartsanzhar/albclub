import React from 'react';
import { Coins, Check } from 'lucide-react';
import BaseModal from '../BaseModal/BaseModal';
import Button from '../../molecules/Button/Button';
import './PointsShopModal.scss';

const PointsShopModal = ({ isOpen, onClose, userPoints, shopItems, onPurchase }) => {
  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Магазин бонусов"
      headerAction={
        <div className="points-shop-modal__points-badge">
          <Coins size={16} />
          <span>{userPoints}</span>
        </div>
      }
    >
      <div className="points-shop-modal">
        <div className="points-shop-modal__categories">
          <div className="shop-category shop-category--purple">
            <p className="shop-category__label">Самое популярное</p>
            <p className="shop-category__title">VIP статус</p>
            <p className="shop-category__icon">👑</p>
          </div>
          <div className="shop-category shop-category--blue">
            <p className="shop-category__label">Лучшая цена</p>
            <p className="shop-category__title">Скидки</p>
            <p className="shop-category__icon">🎯</p>
          </div>
        </div>

        <h2 className="points-shop-modal__section-title">Доступные бонусы</h2>
        <div className="points-shop-modal__items">
          {shopItems.map(item => (
            <div key={item.id} className="shop-item">
              <div className="shop-item__content">
                <div className={`shop-item__icon ${userPoints >= item.cost ? 'shop-item__icon--available' : 'shop-item__icon--unavailable'}`}>
                  <span>{item.icon}</span>
                </div>
                <div className="shop-item__info">
                  <h3 className="shop-item__title">{item.title}</h3>
                  <p className="shop-item__description">{item.description}</p>
                </div>
              </div>
              <div className="shop-item__footer">
                <div className="shop-item__cost">
                  <Coins size={20} className="shop-item__coins" />
                  <span className="shop-item__amount">{item.cost}</span>
                  <span className="shop-item__label">очков</span>
                </div>
                <Button
                  variant={userPoints >= item.cost ? 'primary' : 'secondary'}
                  disabled={userPoints < item.cost}
                  onClick={() => onPurchase?.(item)}
                >
                  {userPoints >= item.cost ? 'Обменять' : 'Недостаточно'}
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="points-shop-modal__tips">
          <h3 className="points-shop-modal__tips-title">💡 Как заработать очки?</h3>
          <div className="points-shop-modal__tips-list">
            <div className="tips-item">
              <Check size={16} className="tips-item__icon" />
              <span>Завершайте испытания (+100 очков)</span>
            </div>
            <div className="tips-item">
              <Check size={16} className="tips-item__icon" />
              <span>Продлевайте подписку (+50 очков)</span>
            </div>
            <div className="tips-item">
              <Check size={16} className="tips-item__icon" />
              <span>Проходите курсы (+30 очков)</span>
            </div>
            <div className="tips-item">
              <Check size={16} className="tips-item__icon" />
              <span>Читайте гайды (+10 очков)</span>
            </div>
          </div>
        </div>
      </div>
    </BaseModal>
  );
};

export default PointsShopModal;
