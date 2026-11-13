// ── Configuration de l'API EduConnect ────────────────────────────────────────
// Mettre USE_MOCK_API = false pour passer en mode réel (backend Django)

export const USE_MOCK_API = false

// URL de production automatique vers Render
const PROD_API_URL = 'https://educonnect-backend-whvh.onrender.com/api'
const PROD_WS_URL = 'wss://educonnect-backend-whvh.onrender.com/ws'

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? PROD_API_URL : 'http://localhost:8000/api')

export const WS_BASE_URL =
  import.meta.env.VITE_WS_URL ||
  (import.meta.env.PROD ? PROD_WS_URL : 'ws://localhost:8000/ws')

export const API_TIMEOUT = 10000 // 10 secondes

export const MOCK_DELAY = {
  short:  150, // Requêtes légères (GET liste)
  medium: 300, // Requêtes standard
  long:   500, // Requêtes lourdes (upload, auth)
}

// Endpoints (pour la doc et la connexion future)
export const ENDPOINTS = {
  // Auth
  LOGIN:    '/auth/login/',
  LOGOUT:   '/auth/logout/',
  REGISTER: '/auth/register/',
  VERIFY_EMAIL: '/auth/verify-email/',
  RESEND_CODE: '/auth/resend-code/',
  ME:       '/auth/me/',
  FORGOT:   '/auth/forgot-password/',
  RESET_PASSWORD: '/auth/reset-password/',
  GOOGLE: '/auth/google/',

  // Users
  USERS:        '/users/',
  USER_PROFILE: (id) => `/users/${id}/`,

  // Schools
  SCHOOLS:       '/schools/',
  SCHOOL_DETAIL: (id) => `/schools/${id}/`,
  SCHOOL_REVIEWS: (id) => `/schools/${id}/reviews/`,

  // Community
  POSTS:          '/posts/',
  POST_STATS:     '/posts/stats/',
  POST_DETAIL:    (id) => `/posts/${id}/`,
  POST_LIKE:      (id) => `/posts/${id}/like/`,
  POST_REPLIES:   (id) => `/posts/${id}/replies/`,
  POST_PIN:       (id) => `/posts/${id}/pin/`,
  POST_REPORT:    (id) => `/posts/${id}/report/`,

  // Events
  EVENTS:           '/events/',
  EVENT_DETAIL:     (id) => `/events/${id}/`,
  EVENT_PARTICIPATE: (id) => `/events/${id}/participate/`,
  EVENT_COMMENTS:   (id) => `/events/${id}/comments/`,

  // Chat
  CHAT_INVITATIONS:       '/chat/invitations/',
  CHAT_INVITATION_RESPOND: (id) => `/chat/invitations/${id}/respond/`,
  CHAT_CONVERSATIONS:     '/chat/conversations/',
  CHAT_MESSAGES:          (conversationId) => `/chat/conversations/${conversationId}/messages/`,

 // Notifications
 NOTIFICATIONS:       '/notifications/',
 NOTIFICATION_READ:   (id) => `/notifications/${id}/read/`,
 NOTIFICATIONS_READ_ALL: '/notifications/read-all/',

  // Admin (back-office) — /api/admin/*
  ADMIN_DASHBOARD:        '/admin/dashboard/',
  ADMIN_USERS:            '/admin/users/',
  ADMIN_USER_STATUS:      (id) => `/admin/users/${id}/status/`,
  ADMIN_SCHOOLS:          '/admin/schools/',
  ADMIN_SCHOOL_DETAIL:    (id) => `/admin/schools/${id}/`,
  ADMIN_SCHOOL_SPONSOR:   (id) => `/admin/schools/${id}/sponsor/`,
  ADMIN_EVENTS:           '/admin/events/',
  ADMIN_EVENT_DETAIL:    (id) => `/admin/events/${id}/`,
  ADMIN_REPORTS:          '/admin/reports/',
  ADMIN_REPORT_STATUS:    (id) => `/admin/reports/${id}/status/`,
  ADMIN_STATISTICS:       '/admin/statistics/',
}
