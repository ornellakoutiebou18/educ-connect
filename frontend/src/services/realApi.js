// src/services/realApi.js
import axios from 'axios';
import { API_BASE_URL, ENDPOINTS } from '../config/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour injecter le token JWT
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('edu_auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Intercepteur pour gérer le refresh token ou la déconnexion sur 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('edu_refresh_token');
      
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, { refresh: refreshToken });
          localStorage.setItem('edu_auth_token', response.data.access);
          originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
          return apiClient(originalRequest);
        } catch {
          // Si le refresh échoue, on déconnecte
          localStorage.removeItem('edu_auth_token');
          localStorage.removeItem('edu_refresh_token');
          window.location.href = '/login';
        }
      } else {
        localStorage.removeItem('edu_auth_token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authRealApi = {
  loginWithCredentials: async (email, password) => {
    const res = await apiClient.post(ENDPOINTS.LOGIN, { email, password });
    localStorage.setItem('edu_auth_token', res.data.token);
    localStorage.setItem('edu_refresh_token', res.data.refresh);
    return res.data;
  },
  logout: async () => {
    const refresh = localStorage.getItem('edu_refresh_token');
    if (refresh) {
      await apiClient.post(ENDPOINTS.LOGOUT, { refresh });
    }
    localStorage.removeItem('edu_auth_token');
    localStorage.removeItem('edu_refresh_token');
  },
  getCurrentUser: async () => {
    const res = await apiClient.get(ENDPOINTS.ME);
    return res.data;
  },
  register: async (data) => {
    const res = await apiClient.post(ENDPOINTS.REGISTER, data);
    if (res.data.token) {
      localStorage.setItem('edu_auth_token', res.data.token);
      localStorage.setItem('edu_refresh_token', res.data.refresh);
    }
    return res.data;
  },
 forgotPassword: async (email) => {
   const res = await apiClient.post(ENDPOINTS.FORGOT, { email });
   return res.data;
 },
 resetPassword: async (token, password, password2) => {
   const res = await apiClient.post(ENDPOINTS.RESET_PASSWORD, { token, password, password2 });
   return res.data;
 },
 verifyEmail: async (email, code) => {
   const res = await apiClient.post(ENDPOINTS.VERIFY_EMAIL, { email, code });
   if (res.data.token) {
     localStorage.setItem('edu_auth_token', res.data.token);
     localStorage.setItem('edu_refresh_token', res.data.refresh);
   }
   return res.data;
  },
  resendCode: async (email) => {
    const res = await apiClient.post(ENDPOINTS.RESEND_CODE, { email });
    return res.data;
  }
};

const adaptReview = (r) => ({
  id: r.id,
  user: r.user || (r.auteur ? `${r.auteur.first_name || ''} ${r.auteur.last_name || ''}`.trim() || r.auteur.username : 'Étudiant'),
  role: r.role || (r.auteur && r.auteur.role) || 'Étudiant',
  note: r.note || 5,
  commentaire: r.commentaire || '',
  date: r.date ? new Date(r.date).toLocaleDateString('fr-FR') : 'Récemment',
});

const adaptSchool = (s) => ({
  id: s.id,
  nom: s.nom,
  sigle: s.sigle || s.nom?.substring(0, 3).toUpperCase() || '',
  type: s.type || 'Université',
  description: s.description || '',
  adresse: s.adresse || '',
  ville: s.ville || '',
  telephone: s.telephone || '',
  email: s.email || '',
  email_contact: s.email_contact || s.email || '',
  site_web: s.site_web || '',
  domaine: s.domaine || '',
  est_featured: Boolean(s.est_featured),
  note_moyenne: s.note_moyenne || 0,
  nombre_etudiants: s.nombre_etudiants || 0,
  logo: s.logo || null,
  nombre_avis: s.nombre_avis ?? (s.avis ? s.avis.length : 0),
  avis: (s.avis || []).map(adaptReview),
  filieres: s.filieres || [
    { id: 1, nom: 'Informatique & Génie Logiciel', niveau: 'Licence / Master', duree: '3 à 5 ans', frais: '650 000 FCFA / an' },
    { id: 2, nom: 'Gestion & Comptabilité', niveau: 'Licence', duree: '3 ans', frais: '500 000 FCFA / an' },
    { id: 3, nom: 'Marketing Digital', niveau: 'Licence', duree: '3 ans', frais: '500 000 FCFA / an' },
  ],
  date_creation: s.date_creation || '2015',
  accreditation: s.accreditation || "Diplômes reconnus par le CAMES & Ministère de l'Enseignement Supérieur",
});

export const schoolsRealApi = {
  getSchools: async (params) => {
    const res = await apiClient.get(ENDPOINTS.SCHOOLS, { params });
    return (res.data || []).map(adaptSchool);
  },
  getSchoolById: async (id) => {
    const res = await apiClient.get(ENDPOINTS.SCHOOL_DETAIL(id));
    return adaptSchool(res.data);
  },
  addReview: async (schoolId, data) => {
    const res = await apiClient.post(ENDPOINTS.SCHOOL_REVIEWS(schoolId), data);
    return adaptReview(res.data);
  },
  incrementViews: async (_id) => {
    return { success: true };
  },
};

const adaptEventComment = (c) => ({
  id: c.id,
  user: c.auteur_nom || (c.auteur ? `${c.auteur.first_name || ''} ${c.auteur.last_name || ''}`.trim() || c.auteur.username : 'Étudiant'),
  auteur_nom: c.auteur_nom || '',
  role: c.role || (c.auteur && c.auteur.role) || 'Étudiant',
  avatar: c.avatar || 'U',
  avatarColor: c.avatarColor || 'from-blue-500 to-indigo-600',
  commentaire: c.contenu || c.commentaire || '',
  contenu: c.contenu || c.commentaire || '',
  date: c.date ? new Date(c.date).toLocaleDateString('fr-FR') : "À l'instant",
  temps_relatif: "À l'instant",
});

const adaptEvent = (e) => ({
  id: e.id,
  titre: e.titre,
  description: e.description || '',
  date_debut: e.date_debut ? new Date(e.date_debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '',
  date_fin: e.date_fin ? new Date(e.date_fin).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '',
  heure: e.heure || (e.date_debut ? new Date(e.date_debut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '09:00'),
  lieu: e.lieu || '',
  type: e.type || 'Événement',
  capacite: e.capacite || 100,
  participants: e.nombre_participants ?? e.participants ?? 0,
  nombre_participants: e.nombre_participants ?? e.participants ?? 0,
  is_participant: Boolean(e.is_participant),
  isParticipating: Boolean(e.is_participant),
  etablissement_sigle: e.etablissement_sigle || 'CAMPUS',
  etablissement_nom: e.etablissement_nom || '',
  commentaires: (e.commentaires || []).map(adaptEventComment),
});

export const communityRealApi = {
  getCommunityStats: async (communaute) => {
    try {
      const res = await apiClient.get(ENDPOINTS.POST_STATS, { params: { communaute } });
      return res.data;
    } catch {
      return { membres_inscrits: 0, discussions: 0, en_ligne: 0 };
    }
  },
  getPosts: async (communaute, params = {}) => {
    const res = await apiClient.get(ENDPOINTS.POSTS, { params: { communaute, ...params } });
    return res.data;
  },
  createPost: async (data) => {
    const res = await apiClient.post(ENDPOINTS.POSTS, data);
    return res.data;
  },
  toggleLike: async (postId) => {
    const res = await apiClient.post(ENDPOINTS.POST_LIKE(postId));
    return res.data;
  },
  addReply: async (postId, contenu) => {
    const res = await apiClient.post(ENDPOINTS.POST_REPLIES(postId), { contenu });
    return res.data;
  },
  reportPost: async (postId, raison) => {
    const res = await apiClient.post(ENDPOINTS.POST_REPORT(postId), { raison });
    return res.data;
  },
};

export const eventsRealApi = {
  getEvents: async (params) => {
    const res = await apiClient.get(ENDPOINTS.EVENTS, { params });
    return (res.data || []).map(adaptEvent);
  },
  getEventById: async (id) => {
    const res = await apiClient.get(ENDPOINTS.EVENT_DETAIL(id));
    return adaptEvent(res.data);
  },
  toggleParticipation: async (eventId) => {
    const res = await apiClient.post(ENDPOINTS.EVENT_PARTICIPATE(eventId));
    return {
      participating: res.data.participating ?? res.data.is_participant,
      is_participant: res.data.is_participant,
      count: res.data.count ?? res.data.nombre_participants,
      message: res.data.message,
    };
  },
  addComment: async (eventId, contenu) => {
    const res = await apiClient.post(ENDPOINTS.EVENT_COMMENTS(eventId), { contenu });
    return adaptEventComment(res.data);
  },
  isParticipating: (_id) => false,
};

// -- Adaptateurs backend -> frontend pour le chat (normalisation des formes) --
const adaptChatUser = (u) => ({
  id: u.id,
  username: u.username,
  name: (u.first_name || u.prenom || '') + ' ' + (u.last_name || u.nom || ''),
  prenom: u.first_name || u.prenom || '',
  nom: u.last_name || u.nom || '',
  role: u.role,
  avatar: u.avatar_initiale || (u.first_name ? u.first_name[0].toUpperCase() : 'U'),
  avatarColor: u.avatar_color || 'from-blue-600 to-indigo-600',
  institution: u.institution || '',
  domain: u.domain || '',
  location: u.location || '',
  email: u.email,
  telephone: u.telephone || '',
  bio: u.bio || '',
})

const adaptInvitation = (inv) => ({
  id: inv.id,
  status: inv.statut === 'acceptee' ? 'accepted' : inv.statut === 'refusee' ? 'declined' : 'pending',
  statut: inv.statut,
  senderId: inv.sender && inv.sender.id,
  receiverId: inv.receiver && inv.receiver.id,
  sender: inv.sender,
  receiver: inv.receiver,
  message: inv.message || '',
  date: inv.date,
})

const adaptMessage = (m) => ({
  id: m.id,
  senderId: m.sender && m.sender.id,
  content: m.contenu || m.content || '',
  contenu: m.contenu,
  timestamp: m.date ? new Date(m.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
  date: m.date ? new Date(m.date).toLocaleDateString('fr-FR') : '',
  status: m.est_lu ? 'read' : 'sent',
})

export const chatRealApi = {
  getUsers: async () => {
    const res = await apiClient.get(ENDPOINTS.USERS);
    return res.data.map(adaptChatUser);
  },
  getInvitations: async () => {
    const res = await apiClient.get(ENDPOINTS.CHAT_INVITATIONS);
    return res.data.map(adaptInvitation);
  },
  sendInvitation: async (receiverId, message) => {
    const res = await apiClient.post(ENDPOINTS.CHAT_INVITATIONS, { receiver_id: receiverId, message });
    return adaptInvitation(res.data);
  },
  respondToInvitation: async (invitationId, status) => {
    const res = await apiClient.post(ENDPOINTS.CHAT_INVITATION_RESPOND(invitationId), { statut: status });
    return res.data;
  },
  getMessages: async (contactId) => {
    // Il faut d'abord trouver la conversation qui implique ce contactId
    // On pourrait soit utiliser une route spéciale, soit filtrer côté front.
    // L'API actuelle renvoie toutes les conversations.
    const res = await apiClient.get(ENDPOINTS.CHAT_CONVERSATIONS);
    const conversations = res.data;
    const conv = conversations.find(c => c.sender.id === contactId || c.receiver.id === contactId);
    if (!conv) return [];
    
    const msgsRes = await apiClient.get(ENDPOINTS.CHAT_MESSAGES(conv.id));
    return msgsRes.data.map(adaptMessage);
  },
  sendMessage: async (contactId, content) => {
    const res = await apiClient.get(ENDPOINTS.CHAT_CONVERSATIONS);
    const conversations = res.data;
    const conv = conversations.find(c => c.sender.id === contactId || c.receiver.id === contactId);
    if (!conv) throw new Error("Conversation non trouvée");

    const msgRes = await apiClient.post(ENDPOINTS.CHAT_MESSAGES(conv.id), { contenu: content });
    return adaptMessage(msgRes.data);
  },
  getCurrentUser: async () => {
    const res = await apiClient.get(ENDPOINTS.ME);
    return res.data;
  }
};

// ── Adaptateurs backend → frontend (normalisation des formes de données) ────

const NOTIF_ICONS = {
  message: '💬',
  invitation: '✉️',
  event: '📅',
  community: '👥',
  system: '⚙️',
};

const tempsRelatif = (isoDate) => {
  if (!isoDate) return '';
  const diff = (Date.now() - new Date(isoDate).getTime()) / 1000;
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
  const jours = Math.floor(diff / 86400);
  if (jours < 30) return `il y a ${jours} j`;
  return new Date(isoDate).toLocaleDateString('fr-FR');
};

const adaptNotification = (n) => ({
  id: n.id,
  type: n.type,
  titre: n.titre,
  contenu: n.contenu,
  est_lue: n.lus,
  icon: NOTIF_ICONS[n.type] || NOTIF_ICONS.system,
  temps_relatif: tempsRelatif(n.date),
  lien: n.lien || '',
});

const adaptProfile = (u) => ({
  id: u.id,
  prenom: u.prenom || u.first_name || '',
  nom: u.nom || u.last_name || '',
  email: u.email || '',
  role: u.role || '',
  bio: u.bio || '',
  avatar: u.avatar_initiale || (u.prenom ? u.prenom.charAt(0).toUpperCase() : 'U'),
  avatarColor: u.avatar_color || 'from-blue-500 to-indigo-600',
  institution: u.institution || '',
  domain: u.domain || '',
  location: u.location || '',
  telephone: u.telephone || '',
  statut_verification: u.statut_verification,
  date_inscription: u.date_joined || '',
  doc_verification: u.doc_verification || '',
});

export const notificationsRealApi = {
  getNotifications: async () => {
    const res = await apiClient.get(ENDPOINTS.NOTIFICATIONS);
    return res.data.map(adaptNotification);
  },
  markAsRead: async (id) => {
    const res = await apiClient.post(ENDPOINTS.NOTIFICATION_READ(id));
    return adaptNotification(res.data);
  },
  markAllAsRead: async () => {
    const res = await apiClient.post(ENDPOINTS.NOTIFICATIONS_READ_ALL);
    return res.data;
  },
  getUnreadCount: async () => {
    const list = await notificationsRealApi.getNotifications();
    return list.filter((n) => !n.est_lue).length;
  },
};

export const profileRealApi = {
  getProfile: async () => {
    const res = await apiClient.get(ENDPOINTS.ME);
    return adaptProfile(res.data);
  },
  updateProfile: async (data) => {
    const payload = {
      prenom: data.prenom,
      nom: data.nom,
      bio: data.bio,
      institution: data.institution,
      domain: data.domain,
      location: data.location,
      telephone: data.telephone,
    };
    const res = await apiClient.patch(ENDPOINTS.ME, payload);
    return adaptProfile(res.data);
  },
};

// ── Admin (back-office) — adaptateurs backend → frontend ────────────────────
// Le backend sérialise déjà les champs attendus (prenom/nom/avatar/status/
// inscription via AdminUserSerializer, etc.) ; on normalise seulement les
// différences de nommage pour coller aux formes attendues par les pages admin.

const ROLE_LABELS = {
  bachelier: 'Bachelier',
  etudiant: 'Étudiant',
  admin: 'Administrateur',
};

const EVENT_TYPE_LABELS = {
  porte_ouverte: 'JPO',
  conference: 'Conférence',
  festif: 'Festif',
  forum: 'Forum',
};

const adaptAdminUser = (u) => ({
  id: u.id,
  avatar: u.avatar,
  prenom: u.prenom,
  nom: u.nom,
  email: u.email,
  role: ROLE_LABELS[u.role] || u.role || '',
  ville: u.ville,
  status: u.status,
  doc: u.doc,
  inscription: u.inscription,
});

const adaptAdminSchool = (s) => ({
  id: s.id,
  sigle: s.sigle,
  nom: s.nom,
  ville: s.ville,
  type: s.type,
  domaine: s.domaine,
  etudiants: s.nombre_etudiants,
  note: s.note_moyenne,
  sponsor: s.est_featured,
  status: s.status,
  datePartenarit: s.datePartenarit,
});

const adaptAdminEvent = (e) => ({
  id: e.id,
  titre: e.titre,
  ecole: e.ecole,
  ville: e.ville,
  type: EVENT_TYPE_LABELS[e.type] || e.type || '',
  date: e.date,
  heure: e.heure,
  description: e.description,
  inscrits: e.inscrits || 0,
  status: e.status,
});

const adaptAdminReport = (r) => ({
  id: r.id,
  type: r.type,
  auteur: r.auteur,
  contenu: r.contenu,
  signalePar: r.signalePar,
  raison: r.raison,
  date: r.date,
  status: r.status,
});

export const adminRealApi = {
  // Tableau de bord
  getDashboard: async () => {
    const res = await apiClient.get(ENDPOINTS.ADMIN_DASHBOARD);
    const d = res.data;
    return {
      stats: d.stats,
      recentUsers: (d.recentUsers || []).map(adaptAdminUser),
      recentEvents: (d.recentEvents || []).map(adaptAdminEvent),
    };
  },

  // Utilisateurs
  getUsers: async (params) => {
    const res = await apiClient.get(ENDPOINTS.ADMIN_USERS, { params });
    return res.data.map(adaptAdminUser);
  },
  updateUserStatus: async (id, status) => {
    const res = await apiClient.post(ENDPOINTS.ADMIN_USER_STATUS(id), { status });
    return adaptAdminUser(res.data);
  },

  // Établissements
  getSchools: async (params) => {
    const res = await apiClient.get(ENDPOINTS.ADMIN_SCHOOLS, { params });
    return res.data.map(adaptAdminSchool);
  },
  toggleSchoolSponsor: async (id) => {
    const res = await apiClient.post(ENDPOINTS.ADMIN_SCHOOL_SPONSOR(id));
    return res.data; // { est_featured }
  },
  deleteSchool: async (id) => {
    await apiClient.delete(ENDPOINTS.ADMIN_SCHOOL_DETAIL(id));
  },

  // Événements
  getEvents: async (params) => {
    const res = await apiClient.get(ENDPOINTS.ADMIN_EVENTS, { params });
    return res.data.map(adaptAdminEvent);
  },
  deleteEvent: async (id) => {
    await apiClient.delete(ENDPOINTS.ADMIN_EVENT_DETAIL(id));
  },

  // Modération (signalements)
  getReports: async (params) => {
    const res = await apiClient.get(ENDPOINTS.ADMIN_REPORTS, { params });
    return res.data.map(adaptAdminReport);
  },
  updateReportStatus: async (id, status) => {
    const res = await apiClient.post(ENDPOINTS.ADMIN_REPORT_STATUS(id), { status });
    return adaptAdminReport(res.data);
  },

  // Statistiques
  getStats: async () => {
    const res = await apiClient.get(ENDPOINTS.ADMIN_STATISTICS);
    return res.data; // { weekly, topDomains, totals }
  },
};
