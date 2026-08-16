// ── src/services/api.js ───────────────────────────────────────────────────────
// Point d'entrée unique pour toutes les APIs
// Bascule automatiquement entre mock (localStorage) et réel (Django REST)

import { USE_MOCK_API } from '../config/api'
import {
  authMockApi,
  schoolsMockApi,
  communityMockApi,
  eventsMockApi,
  notificationsMockApi,
  profileMockApi,
} from './mockApi'
import {
  authRealApi,
  schoolsRealApi,
  communityRealApi,
  eventsRealApi,
  chatRealApi,
  notificationsRealApi,
  profileRealApi,
  adminRealApi,
} from './realApi'
import { mockUsers, initialInvitations, initialMessages } from '../data/mockChat';
import {
  mockAdminUsers,
  mockAdminSchools,
  mockAdminEvents,
  mockAdminReports,
  mockAdminStats,
} from '../data/mockAdmin';

// Helper to initialize local storage with mock data
const initLocalStorage = () => {
  if (!localStorage.getItem('edu_users')) {
    localStorage.setItem('edu_users', JSON.stringify(mockUsers));
  }
  if (!localStorage.getItem('edu_invitations')) {
    localStorage.setItem('edu_invitations', JSON.stringify(initialInvitations));
  }
  if (!localStorage.getItem('edu_messages')) {
    localStorage.setItem('edu_messages', JSON.stringify(initialMessages));
  }
};

initLocalStorage();

// Simple mock API wrappers mimicking actual server requests
const chatMockApi = {
  // Fetch all users
  getUsers: async () => {
    initLocalStorage();
    return JSON.parse(localStorage.getItem('edu_users'));
  },

  // Get current user details
  getCurrentUser: async () => {
    initLocalStorage();
    const users = JSON.parse(localStorage.getItem('edu_users'));
    return users.find(u => u.id === 'user_alima') || users[0];
  },

  // Get all chat invitations (sent and received)
  getInvitations: async () => {
    initLocalStorage();
    return JSON.parse(localStorage.getItem('edu_invitations'));
  },

  // Send an invitation to another student/bachelier
  sendInvitation: async (receiverId, messageContent) => {
    initLocalStorage();
    const invitations = JSON.parse(localStorage.getItem('edu_invitations'));
    const users = JSON.parse(localStorage.getItem('edu_users'));
    const targetUser = users.find(u => u.id === receiverId);
    const currentUser = users.find(u => u.id === 'user_alima');

    if (!targetUser) throw new Error('Utilisateur non trouvé');

    // Check if invitation already exists
    const exists = invitations.find(
      i => (i.senderId === currentUser.id && i.receiverId === receiverId) ||
           (i.senderId === receiverId && i.receiverId === currentUser.id)
    );

    if (exists) {
      return exists;
    }

    const newInv = {
      id: `inv_${Date.now()}`,
      senderId: currentUser.id,
      receiverId: receiverId,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      senderAvatar: currentUser.avatar,
      message: messageContent || `Bonjour ${targetUser.name}, j'aimerais entrer en contact avec vous.`,
      status: 'pending',
      date: 'À l\'instant'
    };

    invitations.push(newInv);
    localStorage.setItem('edu_invitations', JSON.stringify(invitations));
    return newInv;
  },

  // Accept or Decline an invitation
  respondToInvitation: async (invitationId, status) => {
    initLocalStorage();
    const invitations = JSON.parse(localStorage.getItem('edu_invitations'));
    const index = invitations.findIndex(i => i.id === invitationId);
    
    if (index === -1) throw new Error('Invitation non trouvée');
    
    invitations[index].status = status; // 'accepted' or 'declined'
    localStorage.setItem('edu_invitations', JSON.stringify(invitations));

    // If accepted, we can write a starter system message or mock messages between them
    if (status === 'accepted') {
      const messages = JSON.parse(localStorage.getItem('edu_messages'));
      const invitation = invitations[index];
      
      // Check if conversation exists
      const conversationExists = messages.some(
        m => (m.senderId === invitation.senderId && m.receiverId === invitation.receiverId) ||
             (m.senderId === invitation.receiverId && m.receiverId === invitation.senderId)
      );

      if (!conversationExists) {
        // Add a friendly greeting from the sender as the starting message
        messages.push({
          id: `msg_sys_${Date.now()}`,
          senderId: invitation.senderId,
          receiverId: invitation.receiverId,
          content: invitation.message || "Invitation acceptée ! Vous pouvez maintenant échanger par messagerie privée.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          date: 'Aujourd\'hui',
          status: 'read'
        });
        localStorage.setItem('edu_messages', JSON.stringify(messages));
      }
    }

    return invitations[index];
  },

  // Get messages for a conversation with a specific contact
  getMessages: async (contactId) => {
    initLocalStorage();
    const messages = JSON.parse(localStorage.getItem('edu_messages'));
    const currentUser = 'user_alima';

    return messages.filter(
      m => (m.senderId === currentUser && m.receiverId === contactId) ||
           (m.senderId === contactId && m.receiverId === currentUser)
    );
  },

  // Send a new message to a contact
  sendMessage: async (receiverId, content) => {
    initLocalStorage();
    const messages = JSON.parse(localStorage.getItem('edu_messages'));
    const currentUser = 'user_alima';

    const newMsg = {
      id: `msg_${Date.now()}`,
      senderId: currentUser,
      receiverId: receiverId,
      content: content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: 'Aujourd\'hui',
      status: 'sent'
    };

    messages.push(newMsg);
    localStorage.setItem('edu_messages', JSON.stringify(messages));

    // Simulate auto-reply from contact after 1.5 seconds for complete interactivity
    setTimeout(() => {
      const currentMsgs = JSON.parse(localStorage.getItem('edu_messages'));
      
      const autoReply = {
        id: `msg_reply_${Date.now()}`,
        senderId: receiverId,
        receiverId: currentUser,
        content: `Merci pour ton message ! C'est Ibrahim (ou ton contact). Je réponds dès que possible.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: 'Aujourd\'hui',
        status: 'read'
      };

      currentMsgs.push(autoReply);
      localStorage.setItem('edu_messages', JSON.stringify(currentMsgs));
      
      // Dispatch a custom event to notify components of local storage update
      window.dispatchEvent(new Event('edu_messages_updated'));
    }, 1500);

    return newMsg;
  }
};

// Admin (back-office) — version mock alimentée par mockAdmin.js
const adminMockApi = {
  getDashboard: async () => ({
    stats: {
      totalUsers: mockAdminUsers.length,
      pendingUsers: mockAdminUsers.filter((u) => u.status === 'pending').length,
      activeSchools: mockAdminSchools.filter((s) => s.status === 'active').length,
      pendingReports: mockAdminReports.filter((r) => r.status === 'pending').length,
    },
    recentUsers: mockAdminUsers.slice(0, 5),
    recentEvents: mockAdminEvents.slice(0, 5),
  }),
  getUsers: async () => mockAdminUsers,
  updateUserStatus: async (id, status) => {
    const u = mockAdminUsers.find((x) => String(x.id) === String(id));
    return u ? { ...u, status } : u;
  },
  getSchools: async () => mockAdminSchools,
  toggleSchoolSponsor: async (id) => {
    const s = mockAdminSchools.find((x) => String(x.id) === String(id));
    return { est_featured: s ? !s.sponsor : false };
  },
  deleteSchool: async () => {},
  getEvents: async () => mockAdminEvents,
  deleteEvent: async () => {},
  getReports: async () => mockAdminReports,
  updateReportStatus: async (id, status) => {
    const r = mockAdminReports.find((x) => String(x.id) === String(id));
    return r ? { ...r, status } : r;
  },
  getStats: async () => mockAdminStats,
};

// ── Exports des APIs unifiées (mock ou réel selon USE_MOCK_API) ───────────────
export const authApi       = USE_MOCK_API ? authMockApi        : authRealApi
export const schoolsApi    = USE_MOCK_API ? schoolsMockApi     : schoolsRealApi
export const communityApi  = USE_MOCK_API ? communityMockApi   : communityRealApi
export const eventsApi     = USE_MOCK_API ? eventsMockApi      : eventsRealApi
export const chatApi       = USE_MOCK_API ? chatMockApi        : chatRealApi
export const notifApi      = USE_MOCK_API ? notificationsMockApi : notificationsRealApi
export const profileApi    = USE_MOCK_API ? profileMockApi     : profileRealApi
export const adminApi      = USE_MOCK_API ? adminMockApi       : adminRealApi
