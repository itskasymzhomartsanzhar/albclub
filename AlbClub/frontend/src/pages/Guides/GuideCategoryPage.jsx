import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Clock, Check } from 'lucide-react';
import ProgressBar from '../../components/molecules/ProgressBar/ProgressBar';
import { request } from '../../utils/api';
import ENDPOINTS from '../../utils/endpoints';
import './GuideCategoryPage.scss';

const GuideCategoryPage = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState(null);
  const [lessons, setLessons] = useState([]);

  const progressPercent = category?.progress_percent || 0;
  const readCount = category?.read_lessons || 0;
  const totalCount = category?.total_lessons || 0;
  const circumference = 2 * Math.PI * 28;
  const progressStroke = Math.round((progressPercent / 100) * circumference);

  useEffect(() => {
    if (!categoryId) return;
    request.get(ENDPOINTS.guides.detail(categoryId))
      .then((data) => setCategory(data))
      .catch(() => setCategory(null));

    request.get(ENDPOINTS.guideLessons.list, { category: categoryId })
      .then((data) => {
        if (Array.isArray(data)) setLessons(data);
      })
      .catch(() => setLessons([]));
  }, [categoryId]);

  const progressLabel = useMemo(() => {
    if (!totalCount) return 'Пока нет уроков';
    return `Прочитано: ${readCount} из ${totalCount}`;
  }, [readCount, totalCount]);

  return (
    <div className="guide-category-page">
      <div className="guide-category-page__container">
        <div className="guide-category-page__header">
          <button className="guide-category-page__back" onClick={() => navigate('/courses')}>
            <ChevronLeft size={20} />
          </button>
          <h1>{category?.title || 'Гайд'}</h1>
        </div>

        <div className="guide-progress">
          <div className="guide-progress__icon">{category?.icon || '📘'}</div>
          <div className="guide-progress__info">
            <p className="guide-progress__label">{progressLabel}</p>
          </div>
          <div className="guide-progress__ring">
            <svg className="guide-progress__ring-svg" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="28" />
              <circle
                cx="32"
                cy="32"
                r="28"
                strokeDasharray={`${progressStroke} ${circumference}`}
              />
            </svg>
            <span>{progressPercent}%</span>
          </div>
        </div>

        <div className="guide-lessons">
          {lessons.map((lesson) => (
            <button
              key={lesson.id}
              className="guide-lesson-card"
              onClick={() => navigate(`/guides/${categoryId}/lessons/${lesson.id}`)}
            >
              <div className="guide-lesson-card__info">
                <h3>{lesson.title}</h3>
                <div className="guide-lesson-card__meta">
                  <span>
                    <Clock size={14} />
                    {lesson.read_time} мин
                  </span>
                  {lesson.is_read && (
                    <span className="guide-lesson-card__read">
                      <Check size={14} />
                      Прочитано
                    </span>
                  )}
                </div>
              </div>
              <ChevronRight size={22} />
            </button>
          ))}
          {lessons.length === 0 && (
            <div className="guide-lesson-empty">
              Пока нет уроков в этом гайде
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GuideCategoryPage;
