import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Gift, ChevronLeft, Lock, PlayCircle, Clock, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Badge from '../../components/molecules/Badge/Badge';
import ProgressBar from '../../components/molecules/ProgressBar/ProgressBar';
import Button from '../../components/molecules/Button/Button';
import { request } from '../../utils/api';
import ENDPOINTS from '../../utils/endpoints';
import { platformApi } from '../../utils/platformApi';
import './EducationPage.scss';

const EducationPage = () => {
  const navigate = useNavigate();
  const [educationSection, setEducationSection] = useState('main');
  const [streams, setStreams] = useState([]);
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [partnerBonuses, setPartnerBonuses] = useState([]);
  const [guideCategories, setGuideCategories] = useState([]);
  const [platformCourses, setPlatformCourses] = useState([]);
  const [platformMyCourses, setPlatformMyCourses] = useState([]);
  const awardedCoursesRef = useRef(new Set());
  const streamsCount = streams.length;
  const booksCount = books.length;
  const guidesCount = guideCategories.reduce((sum, item) => sum + (item.total_lessons || 0), 0);
  const coursesCount = platformCourses.length;

  const formattedStreams = useMemo(() => {
    const formatDate = (dateString) => {
      const date = new Date(dateString);
      if (Number.isNaN(date.getTime())) return dateString;
      return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    };

    return streams.map((stream) => ({
      id: stream.id,
      title: stream.title,
      date: formatDate(stream.date),
      duration: stream.duration,
      views: stream.views ?? 0,
      youtubeUrl: stream.youtube_url || stream.youtubeUrl || '',
    }));
  }, [streams]);

  useEffect(() => {
    request.get(ENDPOINTS.streams.list)
      .then((data) => {
        if (Array.isArray(data)) {
          setStreams(data);
        }
      })
      .catch(() => {
        setStreams([]);
      });
    request.get(ENDPOINTS.books.list)
      .then((data) => {
        if (Array.isArray(data)) {
          setBooks(data);
        }
      })
      .catch(() => {
        setBooks([]);
      });
    request.get(ENDPOINTS.partnerBonuses.list)
      .then((data) => {
        if (Array.isArray(data)) {
          setPartnerBonuses(data);
        }
      })
      .catch(() => {
        setPartnerBonuses([]);
      });
    request.get(ENDPOINTS.guides.list)
      .then((data) => {
        if (Array.isArray(data)) {
          setGuideCategories(data);
        }
      })
      .catch(() => {
        setGuideCategories([]);
      });
    platformApi.getCourses()
      .then((data) => {
        if (Array.isArray(data)) setPlatformCourses(data);
      })
      .catch(() => {
        setPlatformCourses([]);
      });
    platformApi.getMyCourses()
      .then((data) => {
        if (Array.isArray(data)) setPlatformMyCourses(data);
      })
      .catch(() => {
        setPlatformMyCourses([]);
      });
  }, []);

  const myCoursesMap = useMemo(() => {
    const map = new Map();
    platformMyCourses.forEach((item) => {
      if (item?.course?.id) {
        map.set(item.course.id, item);
      }
    });
    return map;
  }, [platformMyCourses]);

  const courseTotals = useMemo(() => {
    const map = new Map();
    platformCourses.forEach((course) => {
      if (course?.id) {
        map.set(course.id, Number(course.lessons) || 0);
      }
    });
    return map;
  }, [platformCourses]);

  useEffect(() => {
    if (!platformMyCourses.length) return;
    platformMyCourses.forEach((item) => {
      const courseId = item?.course?.id;
      if (!courseId) return;
      if (awardedCoursesRef.current.has(courseId)) return;
      const total = courseTotals.get(courseId) || Number(item?.course?.lessons) || 0;
      const completed = Number(item?.lessons_completed || 0);
      const progress = Number(item?.progress || 0);
      const isCompleted = (total > 0 && completed >= total) || progress >= 100;
      if (!isCompleted) return;
      awardedCoursesRef.current.add(courseId);
      request.post(ENDPOINTS.profile.bonusCourse, { course_id: courseId })
        .catch(() => {});
    });
  }, [platformMyCourses, courseTotals]);

  const mappedCourses = useMemo(() => {
    return platformCourses.map((course) => {
      const myCourse = myCoursesMap.get(course.id);
      const progress = myCourse?.progress ?? 0;
      const lessonsCompleted = myCourse?.lessons_completed ?? 0;
      const lessonsTotal = course.lessons ?? 0;
      const isAccessible = !!myCourse || course.price === 0;
      return {
        ...course,
        progress: Math.round(progress),
        completed: lessonsCompleted,
        lessons: lessonsTotal,
        isAccessible,
      };
    });
  }, [platformCourses, myCoursesMap]);

  const availableCourses = mappedCourses.filter((course) => course.isAccessible);
  const lockedCourses = mappedCourses.filter((course) => !course.isAccessible);
  const openCourse = (courseId) => {
    const url = platformApi.getCourseUrl(courseId);
    window.open(url, '_blank', 'noreferrer');
  };

  return (
    <div className="education-page">
      <div className="education-page__container">
        <h1 className="education-page__title">Обучение</h1>

        {educationSection === 'main' && (
          <div className="education-grid">
            <button onClick={() => setEducationSection('courses')} className="education-grid__card">
              <div className="education-grid__icon">📚</div>
              <h3 className="education-grid__card-title">Курсы</h3>
              <p className="education-grid__count">{coursesCount} курсов</p>
            </button>

            <button onClick={() => setEducationSection('guides')} className="education-grid__card">
              <div className="education-grid__icon">📖</div>
              <h3 className="education-grid__card-title">Гайды</h3>
              <p className="education-grid__count">{guidesCount} гайдов</p>
            </button>

            <button onClick={() => setEducationSection('books')} className="education-grid__card">
              <div className="education-grid__icon">📕</div>
              <h3 className="education-grid__card-title">Саммари</h3>
              <p className="education-grid__count">{booksCount} книг</p>
            </button>

            <button onClick={() => setEducationSection('streams')} className="education-grid__card">
              <div className="education-grid__icon">🎬</div>
              <h3 className="education-grid__card-title">Стримы</h3>
              <p className="education-grid__count">{streamsCount} записей</p>
            </button>

            <button onClick={() => setEducationSection('bonuses')} className="education-grid__card education-grid__card--bonuses">
              <Gift size={32} />
              <div>
                <h3 className="education-grid__card-title">Бонусы партнеров</h3>
                <p className="education-grid__count">Эксклюзивные предложения</p>
              </div>
            </button>
          </div>
        )}

        {/* Courses Section */}
        {educationSection === 'courses' && (
          <>
            <button onClick={() => setEducationSection('main')} className="education-page__back">
              <ChevronLeft size={20} />
              Назад
            </button>

            <div className="courses-section">
              <div className="courses-section__header">
                <h2 className="courses-section__title">По подписке</h2>
                <Badge variant="green">Доступно</Badge>
              </div>
              <div className="courses-list">
                {availableCourses.map((course) => (
                  <div key={course.id} className="course-item" onClick={() => openCourse(course.id)} role="button" tabIndex={0}>
                    <div className="course-item__emoji">{course.banner || '📘'}</div>
                    <div className="course-item__info">
                      <h3 className="course-item__title">{course.title}</h3>
                      {course.access_source === 'albbot' && <Badge variant="green">Доступно через Albbot</Badge>}
                      <p className="course-item__lessons">{course.completed} из {course.lessons} уроков</p>
                      <ProgressBar progress={course.progress} />
                    </div>
                    <div className="course-item__progress">
                      <p className="course-item__percent">{course.progress}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="courses-section">
              <div className="courses-section__header">
                <h2 className="courses-section__title">Премиум курсы</h2>
                <Badge variant="purple">Платные</Badge>
              </div>
              <div className="courses-list">
                {lockedCourses.map((course) => (
                  <div key={course.id} className="course-item course-item--locked" onClick={() => openCourse(course.id)} role="button" tabIndex={0}>
                    <div className="course-item__emoji">{course.banner || '📘'}</div>
                    <div className="course-item__info">
                      <h3 className="course-item__title">{course.title}</h3>
                      <p className="course-item__lessons">{course.lessons} уроков</p>
                      {course.price ? <p className="course-item__price">{course.price}₽</p> : null}
                    </div>
                    <Lock size={20} className="course-item__lock" />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Guides Section */}
        {educationSection === 'guides' && (
          <>
            <button onClick={() => setEducationSection('main')} className="education-page__back">
              <ChevronLeft size={20} />
              Назад
            </button>
            <div className="guides-grid">
              {guideCategories.length === 0 ? (
                <div className="guide-card guide-card--empty">
                  <div className="guide-card__emoji">📘</div>
                  <h3 className="guide-card__name">Пока нет гайдов</h3>
                  <div className="guide-card__progress">
                    <div className="guide-card__stats">
                      <span>0/0</span>
                      <span>0%</span>
                    </div>
                    <ProgressBar progress={0} small />
                  </div>
                </div>
              ) : (
                guideCategories.map((category) => (
                  <button
                    key={category.id}
                    className="guide-card"
                    onClick={() => navigate(`/guides/${category.id}`)}
                  >
                    <div className="guide-card__emoji">{category.icon || '📘'}</div>
                    <h3 className="guide-card__name">{category.title}</h3>
                    <div className="guide-card__progress">
                      <div className="guide-card__stats">
                        <span>{category.read_lessons || 0}/{category.total_lessons || 0}</span>
                        <span>{category.progress_percent || 0}%</span>
                      </div>
                      <ProgressBar progress={category.progress_percent || 0} small />
                    </div>
                  </button>
                ))
              )}
            </div>
          </>
        )}

        {/* Books Section */}
        {educationSection === 'books' && (
          <>
            <button onClick={() => setEducationSection('main')} className="education-page__back">
              <ChevronLeft size={20} />
              Назад
            </button>
            <div className="books-intro">
              <p className="books-intro__label">📚 Библиотека саммари</p>
              <p className="books-intro__text">Ключевые идеи лучших книг по саморазвитию</p>
            </div>
            {selectedBook ? (
              <div className="book-summary">
                <div className="book-summary__header">
                  <button onClick={() => setSelectedBook(null)} className="book-summary__back">
                    <ChevronLeft size={18} />
                    К списку
                  </button>
                  {selectedBook.buyUrl && (
                    <a
                      className="book-summary__buy"
                      href={selectedBook.buyUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Купить полную версию
                    </a>
                  )}
                </div>
                <div className="book-summary__title">
                  <span className="book-summary__emoji">{selectedBook.coverEmoji || '📘'}</span>
                  <div>
                    <h3>{selectedBook.title}</h3>
                    <p>{selectedBook.author}</p>
                  </div>
                </div>
                {selectedBook.summaryPdfUrl ? (
                  <a
                    className="book-summary__open"
                    href={selectedBook.summaryPdfUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Открыть саммари (PDF)
                  </a>
                ) : (
                  <div className="book-summary__empty">
                    Саммари пока недоступно
                  </div>
                )}
                {selectedBook.buyUrl && (
                  <a
                    className="book-summary__buy book-summary__buy--bottom"
                    href={selectedBook.buyUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Купить полную версию
                  </a>
                )}
              </div>
            ) : (
              <div className="books-list">
                {books.map((book) => (
                  <div key={book.id} className="book-item">
                    <div className="book-item__emoji">{book.cover_emoji || '📘'}</div>
                    <div className="book-item__info">
                      <h3 className="book-item__title">{book.title}</h3>
                      <p className="book-item__author">{book.author}</p>
                      <div className="book-item__meta">
                        {book.summary_pdf_url ? (
                          <Badge variant="green">Саммари доступно</Badge>
                        ) : (
                          <Badge variant="gray">Скоро</Badge>
                        )}
                        {book.read_time && (
                          <span className="book-item__time">
                            <Clock size={12} />
                            {book.read_time}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="book-item__action">
                      <Button
                        variant="text"
                        disabled={!book.summary_pdf_url}
                        onClick={() => setSelectedBook({
                          id: book.id,
                          title: book.title,
                          author: book.author,
                          coverEmoji: book.cover_emoji,
                          readTime: book.read_time,
                          summaryPdfUrl: book.summary_pdf_url,
                          buyUrl: book.buy_url,
                        })}
                      >
                        Открыть саммари
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="tip-box">
              <p>💡 Читайте авторские саммари с ключевыми идеями книг. Полные версии можно приобрести по партнерским ссылкам.</p>
            </div>
          </>
        )}

        {/* Streams Section */}
        {educationSection === 'streams' && (
          <>
            <button onClick={() => setEducationSection('main')} className="education-page__back">
              <ChevronLeft size={20} />
              Назад
            </button>
            <div className="streams-list">
              {formattedStreams.length === 0 ? (
                <div className="stream-item">
                  <PlayCircle size={32} className="stream-item__icon" />
                  <div className="stream-item__info">
                    <h3 className="stream-item__title">Пока нет записей стрима</h3>
                    <p className="stream-item__meta">Новые записи появятся позже</p>
                  </div>
                </div>
              ) : (
                formattedStreams.map((stream) => {
                  const Tag = stream.youtubeUrl ? 'a' : 'div';
                  return (
                    <Tag
                      key={stream.id}
                      className="stream-item"
                      href={stream.youtubeUrl || undefined}
                      target={stream.youtubeUrl ? "_blank" : undefined}
                      rel={stream.youtubeUrl ? "noreferrer" : undefined}
                    >
                      <PlayCircle size={32} className="stream-item__icon" />
                      <div className="stream-item__info">
                        <h3 className="stream-item__title">{stream.title}</h3>
                        <p className="stream-item__meta">{stream.date} • {stream.duration}</p>
                      </div>
                      <p className="stream-item__views">{stream.views} просмотров</p>
                    </Tag>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* Bonuses Section */}
        {educationSection === 'bonuses' && (
          <>
            <button onClick={() => setEducationSection('main')} className="education-page__back">
              <ChevronLeft size={20} />
              Назад
            </button>
            <div className="bonuses-list">
              {partnerBonuses.length === 0 ? (
                <div className="bonus-item">
                  <div className="bonus-item__icon">
                    <span>🎁</span>
                  </div>
                  <div className="bonus-item__info">
                    <h3 className="bonus-item__title">Пока нет бонусов партнеров</h3>
                    <p className="bonus-item__description">Новые предложения появятся позже</p>
                  </div>
                </div>
              ) : (
                partnerBonuses.map((bonus) => (
                  <a
                    key={bonus.id}
                    className="bonus-item"
                    href={bonus.referral_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <div className="bonus-item__icon">
                      <span>{bonus.icon || '🎁'}</span>
                    </div>
                    <div className="bonus-item__info">
                      <Badge variant="gray">{bonus.category}</Badge>
                      <h3 className="bonus-item__title">{bonus.title}</h3>
                      <p className="bonus-item__value">{bonus.bonus}</p>
                      <p className="bonus-item__description">{bonus.description}</p>
                    </div>
                    <ChevronRight size={20} />
                  </a>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default EducationPage;
