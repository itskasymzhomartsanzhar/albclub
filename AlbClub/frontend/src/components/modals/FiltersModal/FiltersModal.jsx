import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import Button from '../../molecules/Button/Button';
import './FiltersModal.scss';

const FiltersModal = ({ isOpen, onClose, filters, onApply }) => {
  const [localFilters, setLocalFilters] = useState(filters);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setLocalFilters(filters);
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, filters]);

  if (!isOpen) return null;

  const handleApply = () => {
    onApply(localFilters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters = {
      ageFrom: 18,
      ageTo: 99,
      gender: 'Все',
      lookingFor: 'Все',
      city: ''
    };
    setLocalFilters(resetFilters);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">Фильтры</h2>
          <button onClick={onClose} className="modal__close">
            <X size={24} />
          </button>
        </div>

        <div className="filters-modal">
          <div className="filters-modal__group">
            <label className="filters-modal__label">Возраст</label>
            <div className="filters-modal__range">
              <input
                type="number"
                className="filters-modal__input filters-modal__input--small"
                value={localFilters.ageFrom}
                onChange={(e) => setLocalFilters({ ...localFilters, ageFrom: Number(e.target.value) })}
                min="18"
                max="99"
              />
              <span className="filters-modal__separator">—</span>
              <input
                type="number"
                className="filters-modal__input filters-modal__input--small"
                value={localFilters.ageTo}
                onChange={(e) => setLocalFilters({ ...localFilters, ageTo: Number(e.target.value) })}
                min="18"
                max="99"
              />
            </div>
          </div>

          <div className="filters-modal__group">
            <label className="filters-modal__label">Пол</label>
            <select
              className="filters-modal__input"
              value={localFilters.gender}
              onChange={(e) => setLocalFilters({ ...localFilters, gender: e.target.value })}
            >
              <option value="Все">Все</option>
              <option value="Мужской">Мужской</option>
              <option value="Женский">Женский</option>
            </select>
          </div>

          <div className="filters-modal__group">
            <label className="filters-modal__label">Ищет</label>
            <select
              className="filters-modal__input"
              value={localFilters.lookingFor}
              onChange={(e) => setLocalFilters({ ...localFilters, lookingFor: e.target.value })}
            >
              <option value="Все">Все</option>
              <option value="Дружбу">Дружбу</option>
              <option value="Отношения">Отношения</option>
              <option value="Общение">Общение</option>
            </select>
          </div>

          <div className="filters-modal__group">
            <label className="filters-modal__label">Город</label>
            <input
              type="text"
              className="filters-modal__input"
              value={localFilters.city}
              onChange={(e) => setLocalFilters({ ...localFilters, city: e.target.value })}
              placeholder="Введите город"
            />
          </div>

          <div className="filters-modal__actions">
            <Button variant="secondary" fullWidth onClick={handleReset}>
              Сбросить
            </Button>
            <Button variant="primary" fullWidth onClick={handleApply}>
              Применить
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FiltersModal;
