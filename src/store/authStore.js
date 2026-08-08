// ── src/store/authStore.js ────────────────────────────────────────────────────
// Store Zustand unifié — Authentification + Chat
// Gère : currentUser, auth state, chat state

import { create } from 'zustand';
import { chatApi } from '../services/api';
import { authApi } from '../services/api';

export const useAuthStore = create((set, get) => ({
  // ── Auth State ──
  currentUser:     null,
  isAuthenticated: false,
  authLoading:     false,
  authError:       null,

  // ── Registration State ──
  registrationData: {},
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
      set({ authError: err.message, authLoading: false });
      throw err;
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
      set({ authError: err.message, authLoading: false });
      throw err;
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
      set({ authLoading: false }); // Pas encore connecté, attente vérification
      return result;
    } catch (err) {
      set({ authError: err.message, authLoading: false });
      throw err;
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
        currentUser: result.user 
      });
      return result;
    } catch (err) {
      set({ authError: err.message, authLoading: false });
      throw err;
    }
  },

  // Renvoyer un code de vérification
  resendCode: async (email) => {
    set({ authLoading: true, authError: null });
    try {
      const result = await authApi.resendCode(email);
      set({ authLoading: false, authError: null });
      return result;
    } catch (err) {
      set({ authError: err.message, authLoading: false });
      throw err;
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
}));

// Setup window listener for simulated message auto-replies
if (typeof window !== 'undefined') {
  window.addEventListener('edu_messages_updated', () => {
    useAuthStore.getState().refetchMessages();
  });
}
