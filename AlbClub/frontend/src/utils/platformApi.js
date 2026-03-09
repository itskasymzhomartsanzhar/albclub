const PLATFORM_API_URL = import.meta.env.VITE_PLATFORM_API_URL || '';

const fetchJson = async (url, token) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error(`Platform API error: ${response.status}`);
  }
  return response.json();
};

export const platformApi = {
  getCourses: async (token) => {
    if (!PLATFORM_API_URL) throw new Error('Platform API URL is not set');
    return fetchJson(`${PLATFORM_API_URL}/api/courses/`, token);
  },
  getMyCourses: async (token) => {
    if (!PLATFORM_API_URL) throw new Error('Platform API URL is not set');
    return fetchJson(`${PLATFORM_API_URL}/api/my-courses/`, token);
  },
  getCourseUrl: (courseId) => {
    const base = import.meta.env.VITE_PLATFORM_WEB_URL || 'http://127.0.0.1:5174';
    return `${base}/course/${courseId}`;
  },
  getNotifications: async (token) => {
    if (!PLATFORM_API_URL) throw new Error('Platform API URL is not set');
    return fetchJson(`${PLATFORM_API_URL}/api/notifications/`, token);
  },
  getUnreadCount: async (token) => {
    if (!PLATFORM_API_URL) throw new Error('Platform API URL is not set');
    return fetchJson(`${PLATFORM_API_URL}/api/notifications/unread_count/`, token);
  },
  markNotificationRead: async (id, token) => {
    if (!PLATFORM_API_URL) throw new Error('Platform API URL is not set');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await fetch(`${PLATFORM_API_URL}/api/notifications/${id}/mark_as_read/`, {
      method: 'POST',
      headers,
    });
    if (!response.ok) throw new Error(`Platform API error: ${response.status}`);
    return response.json();
  },
  markAllNotificationsRead: async (token) => {
    if (!PLATFORM_API_URL) throw new Error('Platform API URL is not set');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await fetch(`${PLATFORM_API_URL}/api/notifications/mark_all_as_read/`, {
      method: 'POST',
      headers,
    });
    if (!response.ok) throw new Error(`Platform API error: ${response.status}`);
    return response.json();
  },
};
