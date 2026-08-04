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
        } catch (refreshError) {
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
};

export const schoolsRealApi = {
  getSchools: async (params) => {
    const res = await apiClient.get(ENDPOINTS.SCHOOLS, { params });
    return res.data;
  },
  getSchoolById: async (id) => {
    const res = await apiClient.get(ENDPOINTS.SCHOOL_DETAIL(id));
    return res.data;
  },
  addReview: async (schoolId, data) => {
    const res = await apiClient.post(ENDPOINTS.SCHOOL_REVIEWS(schoolId), data);
    return res.data;
  },
};

export const communityRealApi = {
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
    return res.data;
  },
  getEventById: async (id) => {
    const res = await apiClient.get(ENDPOINTS.EVENT_DETAIL(id));
    return res.data;
  },
  toggleParticipation: async (eventId) => {
    const res = await apiClient.post(ENDPOINTS.EVENT_PARTICIPATE(eventId));
    return res.data; // TODO: the backend route in the original urls was /api/events/{id}/participer/. Wait, the route name in ENDPOINTS is /events/${id}/participate/
  },
  addComment: async (eventId, contenu) => {
    const res = await apiClient.post(ENDPOINTS.EVENT_COMMENTS(eventId), { contenu });
    return res.data;
  },
};

export const chatRealApi = {
  getUsers: async () => {
    const res = await apiClient.get(ENDPOINTS.USERS);
    return res.data;
  },
  getInvitations: async () => {
    const res = await apiClient.get(ENDPOINTS.CHAT_INVITATIONS);
    return res.data;
  },
  sendInvitation: async (receiverId, message) => {
    const res = await apiClient.post(ENDPOINTS.CHAT_INVITATIONS, { receiver_id: receiverId, message });
    return res.data;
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
    return msgsRes.data;
  },
  sendMessage: async (contactId, content) => {
    const res = await apiClient.get(ENDPOINTS.CHAT_CONVERSATIONS);
    const conversations = res.data;
    const conv = conversations.find(c => c.sender.id === contactId || c.receiver.id === contactId);
    if (!conv) throw new Error("Conversation non trouvée");

    const msgRes = await apiClient.post(ENDPOINTS.CHAT_MESSAGES(conv.id), { contenu: content });
    return msgRes.data;
  },
  getCurrentUser: async () => {
    const res = await apiClient.get(ENDPOINTS.ME);
    return res.data;
  }
};
