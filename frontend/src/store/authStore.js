// ── src/store/authStore.js ────────────────────────────────────────────────────
// Store Zustand unifié — Authentification + Chat
// Gère : currentUser, auth state, chat state

import { create } from 'zustand';
import { chatApi } from '../services/api';
import { authApi } from '../services/api';

// Helper : extrait un message lisible depuis une erreur axios/Django
const extractErrorMessage = (err) => {
  const data = err.response?.data;
  if (!data) return err.message || 'Une erreur est survenue.';
  if (typeof data === 'string') return data;
  if (data.detail) return data.detail;
  if (data.email) {
    const val = Array.isArray(data.email) ? data.email[0] : data.email;
    return `Email : ${val}`;
  }
  if (data.username) {
    const val = Array.isArray(data.username) ? data.username[0] : data.username;
    if (typeof val === 'string' && (val.toLowerCase().includes('already exists') || val.toLowerCase().includes('déjà'))) {
      return 'Email : Cette adresse email est déjà associée à un compte. Veuillez vous connecter.';
    }
    return `Identifiant : ${val}`;
  }
  if (data.password) return `Mot de passe : ${Array.isArray(data.password) ? data.password[0] : data.password}`;
  const firstKey = Object.keys(data)[0];
  if (firstKey) {
    const val = data[firstKey];
    return `${firstKey} : ${Array.isArray(val) ? val[0] : val}`;
  }
  return 'Une erreur est survenue.';
};

export const useAuthStore = create((set, get) => ({
  // ── Auth State ──
  currentUser:     null,
  isAuthenticated: false,
  authLoading:     false,
  authError:       null,

  // ── Registration State ──
  registrationData: {},
  devVerificationCode: null, // Code OTP affiché en mode développement (DEBUG=True)
  setRegistrationData: (data) => set((state) => ({ registrationData: { ...state.registrationData, ...data } })),

  // ── Chat State (héritage) ──
  users:          [],
  invitations:    [],
  messages:       [],
  activeContactId: null,
  loading:        false,
  error:          null,

  // ─────────────────────────────────────────────────────────────────────────
  // AUTH ACTIONS
  // ─────────────────────────────────────────────────────────────────────────

  // Connexion via sélection de compte de démo ou credentials
  login: async (userId) => {
    set({ authLoading: true, authError: null });
    try {
      const result = await authApi.login(userId);
      set({
        currentUser:     result.user,
        isAuthenticated: true,
        authLoading:     false,
        authError:       null,
      });
      return result.user;
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ authError: msg, authLoading: false });
      throw new Error(msg, { cause: err });
    }
  },

  // Connexion par email/password
  loginWithCredentials: async (email, password) => {
    set({ authLoading: true, authError: null });
    try {
      const result = await authApi.loginWithCredentials(email, password);
      set({
        currentUser:     result.user,
        isAuthenticated: true,
        authLoading:     false,
        authError:       null,
      });
      return result.user;
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ authError: msg, authLoading: false });
      throw new Error(msg, { cause: err });
    }
  },

  // Déconnexion
  logout: async () => {
    set({ authLoading: true });
    try {
      await authApi.logout();
      set({
        currentUser:     null,
        isAuthenticated: false,
        users:           [],
        invitations:     [],
        messages:        [],
        activeContactId: null,
        authLoading:     false,
        authError:       null,
        devVerificationCode: null,
      });
    } catch (err) {
      set({ authError: err.message, authLoading: false });
    }
  },

  // Inscription
  register: async (data) => {
    set({ authLoading: true, authError: null });
    try {
      const result = await authApi.register(data);
      // Stocker le code OTP dev si renvoyé par le backend (DEBUG=True)
      if (result.dev_verification_code) {
        set({ devVerificationCode: result.dev_verification_code });
      }
      set({ authLoading: false }); // Pas encore connecté, attente vérification
      return result;
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ authError: msg, authLoading: false });
      throw new Error(msg, { cause: err });
    }
  },

  // Vérification email
  verifyEmail: async (code) => {
    set({ authLoading: true, authError: null });
    try {
      const email = get().registrationData.email;
      const result = await authApi.verifyEmail(email, code);
      set({ 
        authLoading: false, 
        isAuthenticated: true, 
        currentUser: result.user,
        devVerificationCode: null, // Nettoyer le code après vérification
      });
      return result;
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ authError: msg, authLoading: false });
      throw new Error(msg, { cause: err });
    }
  },

  // Renvoyer un code de vérification
  resendCode: async (email) => {
    set({ authLoading: true, authError: null });
    try {
      const result = await authApi.resendCode(email);
      // Stocker le code OTP dev si renvoyé par le backend (DEBUG=True)
      if (result.dev_verification_code) {
        set({ devVerificationCode: result.dev_verification_code });
      }
      set({ authLoading: false, authError: null });
      return result;
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ authError: msg, authLoading: false });
      throw new Error(msg, { cause: err });
    }
  },

  // Vérifier si un token existe au démarrage
  checkAuth: async () => {
    const token = localStorage.getItem('edu_auth_token');
    if (!token) {
      set({ isAuthenticated: false, currentUser: null });
      return;
    }
    try {
      const user = await authApi.getCurrentUser();
      if (user) {
        set({ currentUser: user, isAuthenticated: true });
        // Synchroniser le chat aussi
        await get().fetchInitialData();
      } else {
        set({ isAuthenticated: false, currentUser: null });
      }
    } catch {
      set({ isAuthenticated: false, currentUser: null });
    }
  },

  // Centralise le stockage des tokens et l'initialisation de l'état auth
  setAuthFromResponse: (data) => {
    try {
      if (data.token) localStorage.setItem('edu_auth_token', data.token);
      if (data.refresh) localStorage.setItem('edu_refresh_token', data.refresh);
      set({ currentUser: data.user || null, isAuthenticated: !!data.user });
      // Kick off fetching chat data in background
      get().fetchInitialData().catch(() => {});
    } catch {
      // ignore storage errors silently
    }
  },

  clearError: () => set({ authError: null, error: null }),

  // ─────────────────────────────────────────────────────────────────────────
  // CHAT ACTIONS (héritage)
  // ─────────────────────────────────────────────────────────────────────────

  fetchInitialData: async () => {
    set({ loading: true, error: null });
    try {
      await chatApi.getCurrentUser();
      const allUsers    = await chatApi.getUsers();
      const invitations = await chatApi.getInvitations();

      let activeMsgs = [];
      const { activeContactId } = get();
      if (activeContactId) {
        activeMsgs = await chatApi.getMessages(activeContactId);
      }

      set({
        users:      allUsers,
        invitations,
        messages:   activeMsgs,
        loading:    false,
      });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  selectContact: async (contactId) => {
    set({ activeContactId: contactId, loading: true });
    try {
      const msgs = await chatApi.getMessages(contactId);
      set({ messages: msgs, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  acceptInvitation: async (invitationId) => {
    set({ loading: true });
    try {
      await chatApi.respondToInvitation(invitationId, 'accepted');
      await get().fetchInitialData();
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  declineInvitation: async (invitationId) => {
    set({ loading: true });
    try {
      await chatApi.respondToInvitation(invitationId, 'declined');
      await get().fetchInitialData();
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  sendInvitation: async (receiverId, message) => {
    set({ loading: true });
    try {
      await chatApi.sendInvitation(receiverId, message);
      await get().fetchInitialData();
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  sendMessage: async (content) => {
    const { activeContactId } = get();
    if (!activeContactId) return;
    try {
      await chatApi.sendMessage(activeContactId, content);
      const msgs = await chatApi.getMessages(activeContactId);
      set({ messages: msgs });
    } catch (err) {
      set({ error: err.message });
    }
  },

  refetchMessages: async () => {
    const { activeContactId } = get();
    if (!activeContactId) return;
    try {
      const msgs = await chatApi.getMessages(activeContactId);
      set({ messages: msgs });
    } catch (err) {
      console.error('Failed to refetch messages', err);
    }
  },

  // ─────── Real-time chat (WebSocket) ───────
  typingContact: null,

  appendMessage: (msg) => set((state) => {
    // Dedupe par id (le consumer echo le message a l'expediteur aussi)
    if (state.messages.some((m) => String(m.id) === String(msg.id))) return {};
    return { messages: [...state.messages, msg] };
  }),

  setTyping: (contactId) => set({ typingContact: contactId }),

  markReadLocally: (contactId) => set((state) => ({
    messages: state.messages.map((m) =>
      m.senderId === contactId ? { ...m, status: 'read' } : m
    ),
  })),
}));

// Setup window listener for simulated message auto-replies
if (typeof window !== 'undefined') {
  window.addEventListener('edu_messages_updated', () => {
    useAuthStore.getState().refetchMessages();
  });
}
