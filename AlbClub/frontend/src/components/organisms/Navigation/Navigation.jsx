import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Heart, BookOpen, User } from 'lucide-react';
import './Navigation.scss';

const Navigation = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { id: 'home', path: '/', icon: Home, label: 'Главная' },
    { id: 'matching', path: '/matching', icon: Heart, label: 'Знакомства' },
    { id: 'courses', path: '/courses', icon: BookOpen, label: 'Обучение' },
    { id: 'profile', path: '/profile', icon: User, label: 'Профиль' }
  ];

  return (
    <nav className="navigation">
      {navItems.map(item => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;

        return (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            className={`navigation__item ${isActive ? 'navigation__item--active' : ''}`}
          >
            <Icon size={24} />
            <span className="navigation__label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export default Navigation;
