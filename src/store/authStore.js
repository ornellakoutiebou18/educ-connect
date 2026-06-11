import { create } from 'zustand';
import { chatApi } from '../services/api';

export const useAuthStore = create((set, get) => ({
  user: null,
  users: [],
  invitations: [],
  messages: [],
  activeContactId: null,
  loading: false,
  error: null,

  // Fetch initial data from local storage
  fetchInitialData: async () => {
    set({ loading: true, error: null });
    try {
      const currentUser = await chatApi.getCurrentUser();
      const allUsers = await chatApi.getUsers();
      const invitations = await chatApi.getInvitations();
      
      let activeMsgs = [];
      const { activeContactId } = get();
      if (activeContactId) {
        activeMsgs = await chatApi.getMessages(activeContactId);
      }

      set({
        user: currentUser,
        users: allUsers,
        invitations: invitations,
        messages: activeMsgs,
        loading: false
      });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  // Set selected contact for chat
  selectContact: async (contactId) => {
    set({ activeContactId: contactId, loading: true });
    try {
      const msgs = await chatApi.getMessages(contactId);
      set({ messages: msgs, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  // Accept a chat invitation
  acceptInvitation: async (invitationId) => {
    set({ loading: true });
    try {
      await chatApi.respondToInvitation(invitationId, 'accepted');
      await get().fetchInitialData();
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  // Decline a chat invitation
  declineInvitation: async (invitationId) => {
    set({ loading: true });
    try {
      await chatApi.respondToInvitation(invitationId, 'declined');
      await get().fetchInitialData();
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  // Send an invitation
  sendInvitation: async (receiverId, message) => {
    set({ loading: true });
    try {
      await chatApi.sendInvitation(receiverId, message);
      await get().fetchInitialData();
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  // Send a message in active chat
  sendMessage: async (content) => {
    const { activeContactId } = get();
    if (!activeContactId) return;

    try {
      // Send message
      await chatApi.sendMessage(activeContactId, content);
      
      // Update local state immediately for instant feedback
      const msgs = await chatApi.getMessages(activeContactId);
      set({ messages: msgs });
    } catch (err) {
      set({ error: err.message });
    }
  },

  // Force refetch messages (e.g. on auto-reply trigger)
  refetchMessages: async () => {
    const { activeContactId } = get();
    if (!activeContactId) return;
    try {
      const msgs = await chatApi.getMessages(activeContactId);
      set({ messages: msgs });
    } catch (err) {
      console.error('Failed to refetch messages', err);
    }
  }
}));

// Setup window listener for simulated message auto-replies
if (typeof window !== 'undefined') {
  window.addEventListener('edu_messages_updated', () => {
    useAuthStore.getState().refetchMessages();
  });
}