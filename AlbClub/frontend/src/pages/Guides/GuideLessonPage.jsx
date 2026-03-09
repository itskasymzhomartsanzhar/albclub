import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Clock } from 'lucide-react';
import Button from '../../components/molecules/Button/Button';
import { request } from '../../utils/api';
import ENDPOINTS from '../../utils/endpoints';
import { sanitizeHtml } from '../../utils/sanitizeHtml';
import './GuideLessonPage.scss';

const GuideLessonPage = () => {
  const { categoryId, lessonId } = useParams();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!lessonId) return;
    request.get(ENDPOINTS.guideLessons.detail(lessonId))
      .then((data) => setLesson(data))
      .catch(() => setLesson(null));
  }, [lessonId]);

  const safeHtml = useMemo(() => sanitizeHtml(lesson?.html_content || ''), [lesson?.html_content]);

  const handleMarkRead = () => {
    if (!lessonId) return;
    setIsSaving(true);
    request.post(ENDPOINTS.guideLessons.markRead(lessonId))
      .then((data) => setLesson(data))
      .finally(() => setIsSaving(false));
  };

  return (
    <div className="guide-lesson-page">
      <div className="guide-lesson-page__container">
        <button className="guide-lesson-page__back" onClick={() => navigate(`/guides/${categoryId}`)}>
          <ChevronLeft size={20} />
          Назад
        </button>

        <div className="guide-lesson-page__header">
          <h1>{lesson?.title || 'Урок'}</h1>
          {lesson?.read_time && (
            <div className="guide-lesson-page__meta">
              <Clock size={14} />
              {lesson.read_time} мин
            </div>
          )}
        </div>

        <div className="guide-lesson-page__content" dangerouslySetInnerHTML={{ __html: safeHtml }} />

        <div className="guide-lesson-page__actions">
          <Button
            variant={lesson?.is_read ? 'secondary' : 'primary'}
            onClick={handleMarkRead}
            disabled={lesson?.is_read || isSaving}
          >
            {lesson?.is_read ? 'Прочитано' : 'Отметить как прочитано'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default GuideLessonPage;
