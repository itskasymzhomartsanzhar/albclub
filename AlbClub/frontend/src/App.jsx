import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage/HomePage';
import MatchingPage from './pages/MatchingPage/MatchingPage';
import EducationPage from './pages/EducationPage/EducationPage';
import GuideCategoryPage from './pages/Guides/GuideCategoryPage';
import GuideLessonPage from './pages/Guides/GuideLessonPage';
import ProfilePage from './pages/ProfilePage/ProfilePage';
import ProfileSettingsPage from './pages/ProfileSettingsPage/ProfileSettingsPage';
import SupportPage from './pages/SupportPage/SupportPage';
import EventsPage from './pages/EventsPage/EventsPage';
import LeaderboardPage from './pages/LeaderboardPage/LeaderboardPage';
import MyProfilePage from './pages/MyProfilePage/MyProfilePage';
import EditMyProfilePage from './pages/EditMyProfilePage/EditMyProfilePage';
import Navigation from './components/organisms/Navigation/Navigation';
import ChallengeTrackerModal from './components/modals/ChallengeTrackerModal/ChallengeTrackerModal';
import NotificationsPanel from './components/modals/NotificationsPanel/NotificationsPanel';
import SubscriptionModal from './components/modals/SubscriptionModal/SubscriptionModal';
import EventDetailsModal from './components/modals/EventDetailsModal/EventDetailsModal';
import FiltersModal from './components/modals/FiltersModal/FiltersModal';
import MatchesModal from './components/modals/MatchesModal/MatchesModal';
import PointsHistoryModal from './components/modals/PointsHistoryModal/PointsHistoryModal';
import PointsShopModal from './components/modals/PointsShopModal/PointsShopModal';
import ENDPOINTS from './utils/endpoints';
import { API_BASE_URL, request } from './utils/api';
import { INITIAL_TRACKER_DAYS } from './utils/constants';
import { platformApi } from './utils/platformApi';
import './styles/global.scss';

const AppContent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const touchStart = useRef({ x: 0, y: 0, edge: false });
  const swipeEnabled = useRef(true);

  const [currentProfile, setCurrentProfile] = useState(0);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [isRenewingSubscription, setIsRenewingSubscription] = useState(false);
  const [showChallengeTracker, setShowChallengeTracker] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showEventDetails, setShowEventDetails] = useState(null);
  const [showFiltersModal, setShowFiltersModal] = useState(false);
  const [showMatchesModal, setShowMatchesModal] = useState(false);
  const [showPointsHistory, setShowPointsHistory] = useState(false);
  const [showPointsShop, setShowPointsShop] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [userPoints, setUserPoints] = useState(0);
  const [pointsHistoryData, setPointsHistoryData] = useState([]);
  const [shopItems, setShopItems] = useState([]);
  const [trackerDays, setTrackerDays] = useState(INITIAL_TRACKER_DAYS);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileStats, setProfileStats] = useState(null);
  const [profileActivity, setProfileActivity] = useState(null);
  const [profileAwards, setProfileAwards] = useState([]);
  const [profileSettings, setProfileSettings] = useState(null);
  const [lookingForOptions, setLookingForOptions] = useState([]);
  const [interestOptions, setInterestOptions] = useState([]);
  const [events, setEvents] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [matchingProfiles, setMatchingProfiles] = useState([]);
  const [matchingMatches, setMatchingMatches] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardMe, setLeaderboardMe] = useState(null);
  const [filters, setFilters] = useState({
    ageFrom: 18,
    ageTo: 99,
    gender: 'Все',
    lookingFor: 'Все',
    city: ''
  });

  const formatTimeAgo = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '';
    const diff = Math.max(Date.now() - date.getTime(), 0);
    const minutes = Math.floor(diff / (1000 * 60));
    if (minutes < 1) return 'только что';
    if (minutes < 60) return `${minutes} мин`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} ч`;
    const days = Math.floor(hours / 24);
    return `${days} д`;
  };

  const mapNotifications = (items) => (
    items.map((notif) => ({
      id: notif.id,
      title: notif.title,
      message: notif.message,
      time: formatTimeAgo(notif.created_at),
      unread: !notif.is_read,
      link: notif.link,
      type: notif.type,
    }))
  );

  const refreshNotifications = () => {
    platformApi.getNotifications()
      .then((data) => {
        if (Array.isArray(data)) {
          setNotifications(mapNotifications(data));
        }
      })
      .catch(() => setNotifications([]));

    platformApi.getUnreadCount()
      .then((data) => {
        setUnreadNotifications(data?.unread_count ?? 0);
      })
      .catch(() => setUnreadNotifications(0));
  };

  const handleMarkNotificationRead = (notification) => {
    if (!notification?.id || !notification.unread) {
      if (notification?.link) window.open(notification.link, '_blank', 'noreferrer');
      return;
    }
    platformApi.markNotificationRead(notification.id)
      .then(() => {
        setNotifications((prev) => prev.map((item) => (
          item.id === notification.id ? { ...item, unread: false } : item
        )));
        setUnreadNotifications((count) => Math.max(count - 1, 0));
        if (notification.link) window.open(notification.link, '_blank', 'noreferrer');
      })
      .catch(() => {});
  };

  const profileData = {
    name: [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || 'Профиль',
    age: profile?.age || '',
    city: profile?.city_name || '',
    bio: profile?.bio || '',
    lookingFor: profile?.looking_for?.name || '',
    interests: profile?.interests?.map((item) => item.name) || [],
    photoUrl: profile?.primary_photo?.url || profile?.photo_url || '',
  };

  const MONTHS_RU = [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря'
  ];

  const formatJoinedLabel = (dateValue) => {
    if (!dateValue) return 'Участник с ...';
    const date = new Date(`${dateValue}T00:00:00`);
    if (Number.isNaN(date.getTime())) return 'Участник с ...';
    const month = MONTHS_RU[date.getMonth()];
    const year = date.getFullYear();
    return `Участник с ${month} ${year}`;
  };

  const toBirthDateInput = (value) => {
    if (!value) return '';
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return '';
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  };

  const fromBirthDateInput = (value) => {
    const raw = value?.trim();
    if (!raw) return null;
    const parts = raw.split('.');
    if (parts.length !== 3) return raw;
    const [day, month, year] = parts;
    if (!day || !month || !year) return raw;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  };

  const mapGenderToForm = (value) => {
    if (value === 'male') return 'Мужской';
    if (value === 'female') return 'Женский';
    return 'Другое';
  };

  const mapGenderToApi = (value) => {
    if (value === 'Мужской') return 'male';
    if (value === 'Женский') return 'female';
    return 'other';
  };

  const settingsFormData = useMemo(() => ({
    name: [user?.first_name, user?.last_name].filter(Boolean).join(' ') || '',
    birthDate: toBirthDateInput(user?.birth_date),
    gender: mapGenderToForm(user?.gender || ''),
    city: user?.city || '',
    email: user?.email || '',
    phone: user?.phone || '',
    profileVisible: profileSettings?.profile_visible ?? true,
    showActivity: profileSettings?.show_activity ?? true,
    privateProfile: profileSettings?.private_profile ?? false,
    pushNotifications: profileSettings?.push_notifications ?? true,
    emailNotifications: profileSettings?.email_notifications ?? true,
    likesNotifications: profileSettings?.likes_notifications ?? true,
    eventsNotifications: profileSettings?.events_notifications ?? true,
  }), [user, profileSettings]);

  const matches = useMemo(() => matchingMatches, [matchingMatches]);

  useEffect(() => {
    if (currentProfile >= matchingProfiles.length) {
      setCurrentProfile(0);
    }
  }, [matchingProfiles.length, currentProfile]);

  const handleLike = () => {
    const current = matchingProfiles[currentProfile];
    if (!current?.id) return;
    request.post(ENDPOINTS.matching.like(current.id))
      .then((data) => {
        setMatchingProfiles((prev) => prev.filter((item) => item.id !== current.id));
        setCurrentProfile(0);
        if (data?.matched) {
          refreshMatches();
        }
      })
      .catch(() => {});
  };

  const toggleDay = (day) => {
    if (!selectedChallenge) return;
    if (typeof day === 'string' && !Object.prototype.hasOwnProperty.call(trackerDays, day)) return;
    if (typeof day === 'string' && day !== toDateKey(new Date())) return;
    const dayNumber = typeof day === 'string'
      ? getDayIndexFromDate(day, selectedChallenge.startDate)
      : Number(day);
    if (!dayNumber || Number.isNaN(dayNumber)) return;
    const hadParticipation = (selectedChallenge.completedDays || []).length > 0;
    request.post(ENDPOINTS.challenges.toggleDay(selectedChallenge.id), { day: dayNumber })
      .then((data) => {
        const mapped = mapChallenge(data);
        if (!hadParticipation && mapped.completedDays.length > 0) {
          mapped.participants = Math.max(mapped.participants, (selectedChallenge.participants || 0) + 1);
        }
        setTrackerDays(buildTrackerDays(mapped.startDate, mapped.endDate, mapped.completedDays));
        setSelectedChallenge(mapped);
        setChallenges((prev) => prev.map((item) => (item.id === mapped.id ? mapped : item)));
      })
      .catch(() => {});
  };

  const handleSkip = () => {
    const current = matchingProfiles[currentProfile];
    if (!current?.id) return;
    request.post(ENDPOINTS.matching.skip(current.id))
      .then(() => {
        setMatchingProfiles((prev) => prev.filter((item) => item.id !== current.id));
        setCurrentProfile(0);
      })
      .catch(() => {});
  };

  const handleMessage = (profile) => {
    if (!profile?.telegram_username) return;
    const url = `https://t.me/${encodeURIComponent(profile.telegram_username)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };


  const handleShowEventDetails = (event) => {
    setShowEventDetails(event);
  };

  const handleShowChallengeTracker = (challenge) => {
    if (!challenge) return;
    setSelectedChallenge(challenge);
    setTrackerDays(buildTrackerDays(challenge.startDate, challenge.endDate, challenge.completedDays));
    setShowChallengeTracker(true);
  };

  const handleSaveProfile = (updatedData) => {
    const nameParts = (updatedData.name || '').trim().split(' ').filter(Boolean);
    const first_name = nameParts[0] || '';
    const last_name = nameParts.slice(1).join(' ');
    const payload = {
      user: {
        first_name,
        last_name,
        birth_date: fromBirthDateInput(updatedData.birthDate),
        gender: mapGenderToApi(updatedData.gender),
        city: updatedData.city || '',
        email: updatedData.email || '',
        phone: updatedData.phone || '',
      },
      settings: {
        profile_visible: !!updatedData.profileVisible,
        show_activity: !!updatedData.showActivity,
        private_profile: !!updatedData.privateProfile,
        push_notifications: !!updatedData.pushNotifications,
        email_notifications: !!updatedData.emailNotifications,
        likes_notifications: !!updatedData.likesNotifications,
        events_notifications: !!updatedData.eventsNotifications,
      },
    };
    return request.patch(ENDPOINTS.profile.settings, payload)
      .then((data) => {
        setProfileSettings(data.settings);
        setUser((prev) => ({
          ...prev,
          ...data.user,
        }));
        return data;
      });
  };

  const refreshProfile = () => {
    request.get(ENDPOINTS.profile.me)
      .then((data) => {
        setProfile(data);
      })
      .catch(() => {
        setProfile(null);
      });
  };

  const refreshUser = () => {
    request.get(ENDPOINTS.auth.me)
      .then((data) => {
        setUser(data);
        if (typeof data.points === 'number') {
          setUserPoints(data.points);
        }
      })
      .catch(() => {
        setUser(null);
      });
  };

  const refreshProfileStats = () => {
    request.get(ENDPOINTS.profile.stats)
      .then((data) => {
        setProfileStats({
          ...data,
          joinedLabel: formatJoinedLabel(data.joined_date),
        });
      })
      .catch(() => {
        setProfileStats(null);
      });
  };

  const refreshProfileActivity = () => {
    request.get(ENDPOINTS.profile.activity)
      .then((data) => {
        setProfileActivity(data);
      })
      .catch(() => {
        setProfileActivity(null);
      });
  };

  const refreshProfileAwards = () => {
    request.get(ENDPOINTS.profile.awards)
      .then((data) => {
        const mapped = (data || []).map((item) => ({
          id: item.id,
          title: item.award?.title || '',
          icon: item.award?.icon || '',
        }));
        setProfileAwards(mapped);
      })
      .catch(() => {
        setProfileAwards([]);
      });
  };

  const refreshPointsHistory = () => {
    request.get(ENDPOINTS.profile.pointsHistory)
      .then((data) => {
        const mapped = (data || []).map((item) => ({
          id: item.id,
          description: item.description || 'Начисление',
          date: new Date(item.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }),
          points: item.type === 'spend' ? `-${item.amount}` : `+${item.amount}`,
          type: item.type,
        }));
        setPointsHistoryData(mapped);
      })
      .catch(() => {
        setPointsHistoryData([]);
      });
  };

  const refreshUserPoints = () => {
    request.get(ENDPOINTS.profile.points)
      .then((data) => {
        if (typeof data?.points === 'number') setUserPoints(data.points);
      })
      .catch(() => {});
  };

  const refreshShopItems = () => {
    request.get(ENDPOINTS.profile.shopItems)
      .then((data) => {
        const mapped = (data || []).map((item) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          icon: item.icon,
          cost: item.cost,
        }));
        setShopItems(mapped);
      })
      .catch(() => {
        setShopItems([]);
      });
  };

  const refreshProfileSettings = () => {
    request.get(ENDPOINTS.profile.settings)
      .then((data) => {
        setProfileSettings(data.settings);
        setUser((prev) => ({
          ...prev,
          ...data.user,
        }));
      })
      .catch(() => {
        setProfileSettings(null);
      });
  };

  const buildMatchingParams = () => {
    const params = {
      age_from: filters.ageFrom,
      age_to: filters.ageTo,
    };
    if (filters.gender && filters.gender !== 'Все') {
      params.gender = mapGenderToApi(filters.gender);
    }
    if (filters.lookingFor && filters.lookingFor !== 'Все') {
      params.looking_for = filters.lookingFor;
    }
    if (filters.city) {
      params.city = filters.city;
    }
    return params;
  };

  const refreshMatchingProfiles = () => {
    request.get(ENDPOINTS.matching.list, buildMatchingParams())
      .then((data) => {
        const items = Array.isArray(data?.results) ? data.results : Array.isArray(data) ? data : [];
        setMatchingProfiles(items);
        setCurrentProfile(0);
      })
      .catch(() => {
        setMatchingProfiles([]);
        setCurrentProfile(0);
      });
  };

  const refreshMatches = () => {
    request.get(ENDPOINTS.matching.matches)
      .then((data) => {
        if (Array.isArray(data)) setMatchingMatches(data);
      })
      .catch(() => setMatchingMatches([]));
  };

  const handlePurchase = (item) => {
    if (!item) return;
    request.post(ENDPOINTS.profile.shopPurchase, { item_id: item.id })
      .then((data) => {
        if (typeof data.points === 'number') {
          setUserPoints(data.points);
        }
        refreshPointsHistory();
      })
      .catch(() => {});
  };

  const handleDailyBonus = () => {
    request.post(ENDPOINTS.profile.bonusDaily)
      .then((data) => {
        if (typeof data?.points === 'number') {
          setUserPoints(data.points);
        }
        refreshPointsHistory();
      })
      .catch(() => {});
  };

  const handleRenewSubscription = () => {
    if (isRenewingSubscription) return;
    const now = new Date();
    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    setIsRenewingSubscription(true);
    request.post(ENDPOINTS.profile.bonusSubscription, { event_id: monthKey })
      .then((data) => {
        if (typeof data?.points === 'number') {
          setUserPoints(data.points);
        }
        refreshPointsHistory();
        setShowSubscriptionModal(false);
      })
      .catch(() => {})
      .finally(() => setIsRenewingSubscription(false));
  };

  const updateProfile = async (payload, photoFile = null) => {
    const updated = await request.patch(ENDPOINTS.profile.update, payload)
      .then((data) => {
        setProfile(data);
        return data;
      });

    if (photoFile) {
      const uploadResult = await addPhoto(photoFile, true);
      if (uploadResult?.ok) {
        const existing = Array.isArray(profile?.photos) ? profile.photos : [];
        if (existing.length) {
          await Promise.all(existing.map((photo) => deletePhoto(photo.id).catch(() => null)));
        }
      }
    }

    return updated;
  };

  const addPhoto = async (file, isPrimary) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('is_primary', isPrimary ? 'true' : 'false');
    const token = localStorage.getItem('access_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const base = API_BASE_URL.replace(/\/$/, '');
    const response = await fetch(`${base}${ENDPOINTS.profile.photoUpload}`, {
      method: 'POST',
      headers,
      body: formData,
    });
    if (!response.ok) {
      const errorText = await response.text();
      return { ok: false, error: errorText || 'upload_failed' };
    }
    await response.json();
    await refreshProfile();
    return { ok: true };
  };

  const setPrimaryPhoto = (photoId) => {
    return request.post(ENDPOINTS.profile.photoPrimary(photoId))
      .then(() => refreshProfile());
  };

  const deletePhoto = (photoId) => {
    return request.delete(ENDPOINTS.profile.photoDelete(photoId))
      .then(() => refreshProfile());
  };

  const toDate = (value) => (value ? new Date(`${value}T00:00:00`) : null);
  const toDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const buildTrackerDays = (startDate, endDate, completedDays) => {
    const start = toDate(startDate);
    const end = toDate(endDate);
    if (!start || !end) return { ...INITIAL_TRACKER_DAYS };
    const normalized = new Set((completedDays || []).map(Number));
    const result = {};
    const dayMs = 24 * 60 * 60 * 1000;
    const totalDays = Math.floor((end - start) / dayMs) + 1;
    for (let index = 0; index < totalDays; index += 1) {
      const current = new Date(start.getTime() + index * dayMs);
      const dayKey = toDateKey(current);
      const dayNumber = index + 1;
      result[dayKey] = normalized.has(dayNumber);
    }
    return result;
  };

  const getDayIndexFromDate = (dateKey, startDate) => {
    const start = toDate(startDate);
    const current = toDate(dateKey);
    if (!start || !current) return null;
    const dayMs = 24 * 60 * 60 * 1000;
    return Math.floor((current - start) / dayMs) + 1;
  };

  const formatEventDate = (dateString) => {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  };

  const mapEvent = (event) => ({
    ...event,
    dateISO: event.date,
    date: formatEventDate(event.date),
    time: event.time ? event.time.slice(0, 5) : '',
    participants: event.participants ?? 0,
    maxParticipants: event.max_participants ?? event.maxParticipants ?? 0,
    isRegistered: event.is_registered ?? false,
  });

  const mapChallenge = (challenge) => {
    const startDate = challenge.start_date ?? null;
    const endDate = challenge.end_date ?? null;
    const today = new Date();
    const toDate = (value) => (value ? new Date(`${value}T00:00:00`) : null);
    const start = toDate(startDate);
    const end = toDate(endDate);
    const withinDates = start && end ? today >= start && today <= end : null;
    const isActive = typeof challenge.is_active === 'boolean'
      ? challenge.is_active
      : withinDates === null ? true : withinDates;

    return {
      id: challenge.id,
      title: challenge.title,
      icon: challenge.icon,
      participants: challenge.participants ?? 0,
      daysLeft: challenge.days_left ?? 0,
      progress: challenge.progress ?? 0,
      totalDays: challenge.total_days ?? 30,
      startDate,
      endDate,
      completedDays: Array.isArray(challenge.completed_days) ? challenge.completed_days : [],
      isActive,
    };
  };

  const refreshEvents = () => {
    request.get(ENDPOINTS.events.list)
      .then((data) => {
        if (Array.isArray(data)) {
          setEvents(data.map(mapEvent));
        }
      })
      .catch(() => {
        setEvents([]);
      });
  };

  useEffect(() => {
    request.get(ENDPOINTS.challenges.list)
      .then((data) => {
        if (!Array.isArray(data)) return;
        const mappedList = data.map(mapChallenge).filter((item) => item.isActive);
        setChallenges(mappedList);
        const initial = mappedList[0] || null;
        if (initial) {
          setSelectedChallenge(initial);
          setTrackerDays(buildTrackerDays(initial.startDate, initial.endDate, initial.completedDays));
        }
      })
      .catch(() => {
        setChallenges([]);
        setSelectedChallenge(null);
      });
    refreshEvents();
    refreshProfile();
    refreshUser();
    refreshProfileStats();
    refreshProfileActivity();
    refreshProfileAwards();
    refreshUserPoints();
    refreshPointsHistory();
    refreshShopItems();
    refreshProfileSettings();
    refreshMatchingProfiles();
    refreshMatches();
    request.get(ENDPOINTS.lookingFor.list)
      .then((data) => {
        if (Array.isArray(data)) setLookingForOptions(data);
      })
      .catch(() => {
        setLookingForOptions([]);
      });
    request.get(ENDPOINTS.interests.list)
      .then((data) => {
        if (Array.isArray(data)) setInterestOptions(data);
      })
      .catch(() => {
        setInterestOptions([]);
      });
    request.get(ENDPOINTS.leaderboard.list)
      .then((data) => {
        if (Array.isArray(data)) setLeaderboard(data);
      })
      .catch(() => {
        setLeaderboard([]);
      });
    request.get(ENDPOINTS.leaderboard.me)
      .then((data) => {
        setLeaderboardMe(data);
      })
      .catch(() => {
        setLeaderboardMe(null);
      });
    refreshNotifications();
  }, []);

  useEffect(() => {
    refreshMatchingProfiles();
  }, [filters]);

  useEffect(() => {
    if (showNotifications) {
      refreshNotifications();
    }
  }, [showNotifications]);

  useEffect(() => {
    if (showMatchesModal) {
      refreshMatches();
    }
  }, [showMatchesModal]);

  const handleJoinEvent = (event) => {
    if (!event?.id) return;
    request.post(ENDPOINTS.events.join(event.id))
      .then((data) => {
        const mapped = mapEvent(data);
        setEvents((prev) => prev.map((item) => (item.id === mapped.id ? mapped : item)));
        setShowEventDetails(mapped);
      })
      .catch(() => {});
  };

  const hideNavigation = location.pathname === '/settings' ||
                         location.pathname === '/support' ||
                         location.pathname === '/events' ||
                         location.pathname === '/leaderboard' ||
                         location.pathname === '/my-profile' ||
                         location.pathname === '/edit-my-profile' ||
                         location.pathname.startsWith('/guides');
  const mainRoutes = ['/', '/matching', '/courses', '/profile'];

  const handleTouchStart = (event) => {
    if (event.target?.closest?.('.profile-card')) {
      swipeEnabled.current = false;
      return;
    }
    swipeEnabled.current = true;
    const touch = event.touches[0];
    const edge = touch.clientX < 24 || touch.clientX > window.innerWidth - 24;
    touchStart.current = { x: touch.clientX, y: touch.clientY, edge };
  };

  const handleTouchEnd = (event) => {
    if (!swipeEnabled.current) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.current.x;
    const dy = touch.clientY - touchStart.current.y;
    if (!touchStart.current.edge) return;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    const index = mainRoutes.indexOf(location.pathname);
    if (index === -1) return;
    const nextIndex = dx < 0 ? index + 1 : index - 1;
    if (nextIndex < 0 || nextIndex >= mainRoutes.length) return;
    navigate(mainRoutes[nextIndex]);
  };

  return (
    <div className="app" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <Routes>
        <Route path="/" element={
          <HomePage
            onShowNotifications={() => setShowNotifications(true)}
            onShowSubscriptionModal={() => setShowSubscriptionModal(true)}
            onShowChallengeTracker={handleShowChallengeTracker}
            onShowEventDetails={handleShowEventDetails}
            onShowAllEvents={() => navigate('/events')}
            onShowFullLeaderboard={() => navigate('/leaderboard')}
            unreadNotifications={unreadNotifications}
            challenges={challenges.filter((item) => item.isActive)}
            events={events}
            leaderboard={leaderboard}
          />
        } />

        <Route path="/matching" element={
          <MatchingPage
            currentProfile={currentProfile}
            profiles={matchingProfiles}
            onLike={handleLike}
            onSkip={handleSkip}
            onShowMyProfile={() => navigate('/my-profile')}
            onShowAllEvents={() => navigate('/events')}
            onShowFilters={() => setShowFiltersModal(true)}
            onShowMatches={() => setShowMatchesModal(true)}
          />
        } />

        <Route path="/courses" element={<EducationPage />} />
        <Route path="/guides/:categoryId" element={<GuideCategoryPage />} />
        <Route path="/guides/:categoryId/lessons/:lessonId" element={<GuideLessonPage />} />

        <Route path="/profile" element={
          <ProfilePage
            profileData={profileData}
            stats={profileStats}
            userPoints={userPoints}
            activity={profileActivity}
            awards={profileAwards}
            onShowPointsHistory={() => setShowPointsHistory(true)}
            onShowPointsShop={() => setShowPointsShop(true)}
            onShowProfileSettings={() => navigate('/settings')}
            onShowSupport={() => navigate('/support')}
          />
        } />

        <Route path="/settings" element={
          <ProfileSettingsPage
            profileData={settingsFormData}
            onBack={() => navigate('/profile')}
            onSave={handleSaveProfile}
          />
        } />

        <Route path="/support" element={
          <SupportPage onBack={() => navigate('/profile')} />
        } />

        <Route path="/events" element={
          <EventsPage
            events={events}
            onBack={() => navigate('/')}
            onEventClick={handleShowEventDetails}
          />
        } />

        <Route path="/leaderboard" element={
          <LeaderboardPage
            leaderboard={leaderboard}
            me={leaderboardMe}
            onBack={() => navigate('/')}
          />
        } />

        <Route path="/my-profile" element={
          <MyProfilePage
            myProfile={profileData}
            onBack={() => navigate('/matching')}
            onEdit={() => navigate('/edit-my-profile')}
          />
        } />

        <Route path="/edit-my-profile" element={
          <EditMyProfilePage
            myProfile={profile}
            lookingForOptions={lookingForOptions}
            interestOptions={interestOptions}
            onSave={updateProfile}
            onAddPhoto={addPhoto}
            onSetPrimaryPhoto={setPrimaryPhoto}
            onDeletePhoto={deletePhoto}
            onBack={() => navigate('/my-profile')}
          />
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!hideNavigation && <Navigation />}

      <ChallengeTrackerModal
        isOpen={showChallengeTracker}
        onClose={() => setShowChallengeTracker(false)}
        challenge={selectedChallenge}
        trackerDays={trackerDays}
        onToggleDay={toggleDay}
        startDate={selectedChallenge?.startDate || null}
        endDate={selectedChallenge?.endDate || null}
      />

      <NotificationsPanel
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={notifications}
        onMarkRead={handleMarkNotificationRead}
      />

      <SubscriptionModal
        isOpen={showSubscriptionModal}
        onClose={() => setShowSubscriptionModal(false)}
        onRenew={handleRenewSubscription}
        isRenewing={isRenewingSubscription}
      />

      <EventDetailsModal
        isOpen={!!showEventDetails}
        onClose={() => setShowEventDetails(null)}
        event={showEventDetails}
        onJoin={handleJoinEvent}
      />

      <FiltersModal
        isOpen={showFiltersModal}
        onClose={() => setShowFiltersModal(false)}
        filters={filters}
        onApply={(newFilters) => setFilters(newFilters)}
      />

      <MatchesModal
        isOpen={showMatchesModal}
        onClose={() => setShowMatchesModal(false)}
        matches={matches}
        onMessage={handleMessage}
      />

      <PointsHistoryModal
        isOpen={showPointsHistory}
        onClose={() => setShowPointsHistory(false)}
        userPoints={userPoints}
        pointsHistory={pointsHistoryData}
        onShowShop={() => setShowPointsShop(true)}
        onClaimBonus={handleDailyBonus}
      />

      <PointsShopModal
        isOpen={showPointsShop}
        onClose={() => setShowPointsShop(false)}
        userPoints={userPoints}
        shopItems={shopItems}
        onPurchase={handlePurchase}
      />
    </div>
  );
};

const App = () => <AppContent />;

export default App;
