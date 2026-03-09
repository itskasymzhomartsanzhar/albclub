import React from 'react';
import { ChevronLeft, Headphones, Lightbulb, AlertTriangle, MessageSquare, ChevronRight } from 'lucide-react';
import './SupportPage.scss';

const SupportPage = ({ onBack }) => {
  const supportOptions = [
    {
      id: 'general',
      title: 'Общая поддержка',
      description: 'Ответим на любые вопросы',
      icon: Headphones,
      colorClass: 'support-option__icon--blue'
    },
    {
      id: 'suggest',
      title: 'Предложить идею',
      description: 'Поделитесь вашими идеями',
      icon: Lightbulb,
      colorClass: 'support-option__icon--purple'
    },
    {
      id: 'complaint',
      title: 'Пожаловаться',
      description: 'Сообщить о нарушении',
      icon: AlertTriangle,
      colorClass: 'support-option__icon--red'
    },
    {
      id: 'faq',
      title: 'FAQ',
      description: 'Частые вопросы',
      icon: MessageSquare,
      colorClass: 'support-option__icon--green'
    }
  ];

  const handleOptionClick = (optionId) => {
    console.log('Selected option:', optionId);
    // Здесь будет логика перехода к соответствующей форме
  };

  return (
    <div className="support-page">
      <div className="support-page__header">
        <button onClick={onBack} className="support-page__back">
          <ChevronLeft size={24} />
        </button>
        <h1 className="support-page__title">Поддержка</h1>
      </div>

      <div className="support-page__container">
        <div className="support-options">
          {supportOptions.map(option => {
            const Icon = option.icon;
            return (
              <button
                key={option.id}
                className="support-option"
                onClick={() => handleOptionClick(option.id)}
              >
                <div className="support-option__content">
                  <div className={`support-option__icon ${option.colorClass}`}>
                    <Icon size={20} />
                  </div>
                  <div className="support-option__text">
                    <p className="support-option__title">{option.title}</p>
                    <p className="support-option__subtitle">{option.description}</p>
                  </div>
                </div>
                <ChevronRight size={20} className="support-option__arrow" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SupportPage;
