// ── src/constants/routes.js ───────────────────────────────────────────────────
// Toutes les routes de l'application EduConnect, centralisées

export const ROUTES = {
  // Public
  HOME:     '/',
  LOGIN:    '/login',
  FORGOT:   '/forgot-password',
  RESET_PASSWORD: '/reset-password',

  // Register steps
  REGISTER:              '/register',
  REGISTER_INFORMATIONS: '/register/informations',
  REGISTER_VERIFICATION: '/register/verification',
  REGISTER_CONFIRMATION: '/register/confirmation',

  // Utilisateur
  DASHBOARD:   '/dashboard',

  SCHOOL_PUB:        '/school-pub',
  SCHOOL_PUB_DETAIL: (id) => `/school-pub/${id}`,

  COMMUNITY_BACHELIERS: '/community/bacheliers',
  COMMUNITY_ETUDIANTS:  '/community/etudiants',

  EVENTS:        '/events',
  EVENT_DETAIL:  (id) => `/events/${id}`,

  CHAT:               '/chat',
  CHAT_CONVERSATION:  (id) => `/chat/${id}`,
  CHAT_INVITATIONS:   '/chat/invitations',

  PROFILE:      '/profile',
  PROFILE_EDIT: '/profile/edit',

  NOTIFICATIONS: '/notifications',

  // Admin
  ADMIN:            '/admin',
  ADMIN_USERS:      '/admin/users',
  ADMIN_SCHOOLS:    '/admin/schools',
  ADMIN_EVENTS:     '/admin/events',
  ADMIN_MODERATION: '/admin/moderation',
  ADMIN_STATISTICS: '/admin/statistics',
}

// Rôles utilisateur
export const ROLES = {
  BACHELIER: 'bachelier',
  ETUDIANT:  'etudiant',
  ADMIN:     'admin',
}

// Redirections par rôle après connexion
export const ROLE_REDIRECTS = {
  [ROLES.BACHELIER]: ROUTES.DASHBOARD,
  [ROLES.ETUDIANT]:  ROUTES.DASHBOARD,
  [ROLES.ADMIN]:     ROUTES.ADMIN,
}
