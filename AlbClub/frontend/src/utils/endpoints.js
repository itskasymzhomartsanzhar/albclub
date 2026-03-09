
export default {
  auth: {
    telegram: "/api/auth/telegram/",
    refresh: "/api/auth/token/refresh/",
    me: "/api/auth/me/",
    update: "/api/auth/me/update/",
  },
  challenges: {
    list: "/api/challenges/",
    current: "/api/challenges/current/",
    toggleDay: (id) => `/api/challenges/${id}/toggle_day/`,
    join: (id) => `/api/challenges/${id}/join/`,
  },
  events: {
    list: "/api/events/",
    join: (id) => `/api/events/${id}/join/`,
  },
  streams: {
    list: "/api/streams/",
  },
  books: {
    list: "/api/books/",
  },
  partnerBonuses: {
    list: "/api/partner-bonuses/",
  },
  guides: {
    list: "/api/guides/",
    detail: (id) => `/api/guides/${id}/`,
  },
  guideLessons: {
    list: "/api/guide-lessons/",
    detail: (id) => `/api/guide-lessons/${id}/`,
    markRead: (id) => `/api/guide-lessons/${id}/mark_read/`,
  },
  leaderboard: {
    list: "/api/leaderboard/",
    me: "/api/leaderboard/me/",
  },
  profile: {
    me: "/api/profile/me/",
    update: "/api/profile/update_me/",
    photos: "/api/profile/photos/",
    photoUpload: "/api/profile/photos/upload/",
    photoPrimary: (id) => `/api/profile/photos/${id}/primary/`,
    photoDelete: (id) => `/api/profile/photos/${id}/`,
    stats: "/api/profile/stats/",
    points: "/api/profile/points/",
    pointsHistory: "/api/profile/points/history/",
    bonusDaily: "/api/profile/bonus/daily/",
    bonusCourse: "/api/profile/bonus/course/",
    bonusSubscription: "/api/profile/bonus/subscription/",
    activity: "/api/profile/activity/",
    awards: "/api/profile/awards/",
    shopItems: "/api/profile/shop/items/",
    shopPurchase: "/api/profile/shop/purchase/",
    settings: "/api/profile/settings/",
  },
  lookingFor: {
    list: "/api/looking-for/",
  },
  interests: {
    list: "/api/interests/",
  },
  matching: {
    list: "/api/matching/",
    like: (id) => `/api/matching/${id}/like/`,
    skip: (id) => `/api/matching/${id}/skip/`,
    matches: "/api/matching/matches/",
  },


};
