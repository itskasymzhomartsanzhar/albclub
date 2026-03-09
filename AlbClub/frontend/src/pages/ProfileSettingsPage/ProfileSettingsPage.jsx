import React, { useEffect, useState } from 'react';
import { ChevronLeft, User, Mail, Phone, MapPin, Calendar, Lock, Bell, Eye, Heart, Shield } from 'lucide-react';
import Button from '../../components/molecules/Button/Button';
import './ProfileSettingsPage.scss';

const ProfileSettingsPage = ({ profileData, onBack, onSave }) => {
  const [formData, setFormData] = useState(profileData);
  const [activeSection, setActiveSection] = useState('personal');

  useEffect(() => {
    setFormData(profileData);
  }, [profileData]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    await onSave(formData);
    onBack();
  };

  return (
    <div className="settings-page">
      <div className="settings-page__header">
        <button onClick={onBack} className="settings-page__back">
          <ChevronLeft size={24} />
        </button>
        <h1 className="settings-page__title">Настройки профиля</h1>
      </div>

      <div className="settings-page__container">
        <div className="settings-tabs">
          <button
            className={`settings-tabs__item ${activeSection === 'personal' ? 'settings-tabs__item--active' : ''}`}
            onClick={() => setActiveSection('personal')}
          >
            <User size={20} />
            Личные данные
          </button>
          <button
            className={`settings-tabs__item ${activeSection === 'privacy' ? 'settings-tabs__item--active' : ''}`}
            onClick={() => setActiveSection('privacy')}
          >
            <Shield size={20} />
            Приватность
          </button>
          <button
            className={`settings-tabs__item ${activeSection === 'notifications' ? 'settings-tabs__item--active' : ''}`}
            onClick={() => setActiveSection('notifications')}
          >
            <Bell size={20} />
            Уведомления
          </button>
        </div>

        {activeSection === 'personal' && (
          <div className="settings-section">
            <div className="settings-form">
              <div className="settings-form__group">
                <label className="settings-form__label">
                  <User size={16} />
                  Имя и фамилия
                </label>
                <input
                  type="text"
                  className="settings-form__input"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Введите имя"
                />
              </div>

              <div className="settings-form__group">
                <label className="settings-form__label">
                  <Calendar size={16} />
                  Дата рождения
                </label>
                <input
                  type="text"
                  className="settings-form__input"
                  value={formData.birthDate}
                  onChange={(e) => handleChange('birthDate', e.target.value)}
                  placeholder="ДД.ММ.ГГГГ"
                />
              </div>

              <div className="settings-form__group">
                <label className="settings-form__label">
                  <User size={16} />
                  Пол
                </label>
                <select
                  className="settings-form__input"
                  value={formData.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                >
                  <option value="Мужской">Мужской</option>
                  <option value="Женский">Женский</option>
                  <option value="Другое">Другое</option>
                </select>
              </div>

              <div className="settings-form__group">
                <label className="settings-form__label">
                  <MapPin size={16} />
                  Город
                </label>
                <input
                  type="text"
                  className="settings-form__input"
                  value={formData.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  placeholder="Введите город"
                />
              </div>

              <div className="settings-form__group">
                <label className="settings-form__label">
                  <Mail size={16} />
                  Email
                </label>
                <input
                  type="email"
                  className="settings-form__input"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="example@mail.com"
                />
              </div>

              <div className="settings-form__group">
                <label className="settings-form__label">
                  <Phone size={16} />
                  Телефон
                </label>
                <input
                  type="tel"
                  className="settings-form__input"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+7 (999) 123-45-67"
                />
              </div>

              <button className="settings-form__link">
                <Lock size={16} />
                Изменить пароль
              </button>
            </div>
          </div>
        )}

        {activeSection === 'privacy' && (
          <div className="settings-section">
            <div className="settings-list-page">
              <div className="settings-list-page__item">
                <div className="settings-list-page__info">
                  <Eye size={20} className="settings-list-page__icon" />
                  <div className="settings-list-page__text">
                    <h3 className="settings-list-page__title">Профиль виден всем</h3>
                    <p className="settings-list-page__description">Другие пользователи могут видеть ваш профиль</p>
                  </div>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={!!formData.profileVisible}
                    onChange={(e) => handleChange('profileVisible', e.target.checked)}
                  />
                  <span className="settings-toggle__slider"></span>
                </label>
              </div>

              <div className="settings-list-page__item">
                <div className="settings-list-page__info">
                  <Heart size={20} className="settings-list-page__icon" />
                  <div className="settings-list-page__text">
                    <h3 className="settings-list-page__title">Показывать активность</h3>
                    <p className="settings-list-page__description">Отображать вашу активность в приложении</p>
                  </div>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={!!formData.showActivity}
                    onChange={(e) => handleChange('showActivity', e.target.checked)}
                  />
                  <span className="settings-toggle__slider"></span>
                </label>
              </div>

              <div className="settings-list-page__item">
                <div className="settings-list-page__info">
                  <Shield size={20} className="settings-list-page__icon" />
                  <div className="settings-list-page__text">
                    <h3 className="settings-list-page__title">Приватный профиль</h3>
                    <p className="settings-list-page__description">Только подтвержденные контакты</p>
                  </div>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={!!formData.privateProfile}
                    onChange={(e) => handleChange('privateProfile', e.target.checked)}
                  />
                  <span className="settings-toggle__slider"></span>
                </label>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'notifications' && (
          <div className="settings-section">
            <div className="settings-list-page">
              <div className="settings-list-page__item">
                <div className="settings-list-page__info">
                  <Bell size={20} className="settings-list-page__icon" />
                  <div className="settings-list-page__text">
                    <h3 className="settings-list-page__title">Push-уведомления</h3>
                    <p className="settings-list-page__description">Получать уведомления на устройство</p>
                  </div>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={!!formData.pushNotifications}
                    onChange={(e) => handleChange('pushNotifications', e.target.checked)}
                  />
                  <span className="settings-toggle__slider"></span>
                </label>
              </div>

              <div className="settings-list-page__item">
                <div className="settings-list-page__info">
                  <Mail size={20} className="settings-list-page__icon" />
                  <div className="settings-list-page__text">
                    <h3 className="settings-list-page__title">Email-уведомления</h3>
                    <p className="settings-list-page__description">Получать письма на почту</p>
                  </div>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={!!formData.emailNotifications}
                    onChange={(e) => handleChange('emailNotifications', e.target.checked)}
                  />
                  <span className="settings-toggle__slider"></span>
                </label>
              </div>

              <div className="settings-list-page__item">
                <div className="settings-list-page__info">
                  <Heart size={20} className="settings-list-page__icon" />
                  <div className="settings-list-page__text">
                    <h3 className="settings-list-page__title">Новые симпатии</h3>
                    <p className="settings-list-page__description">Уведомлять о новых лайках</p>
                  </div>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={!!formData.likesNotifications}
                    onChange={(e) => handleChange('likesNotifications', e.target.checked)}
                  />
                  <span className="settings-toggle__slider"></span>
                </label>
              </div>

              <div className="settings-list-page__item">
                <div className="settings-list-page__info">
                  <Calendar size={20} className="settings-list-page__icon" />
                  <div className="settings-list-page__text">
                    <h3 className="settings-list-page__title">События и мероприятия</h3>
                    <p className="settings-list-page__description">Напоминания о предстоящих событиях</p>
                  </div>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={!!formData.eventsNotifications}
                    onChange={(e) => handleChange('eventsNotifications', e.target.checked)}
                  />
                  <span className="settings-toggle__slider"></span>
                </label>
              </div>
            </div>
          </div>
        )}

        <div className="settings-page__actions">
          <Button variant="primary" fullWidth onClick={handleSave}>
            Сохранить изменения
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettingsPage;
