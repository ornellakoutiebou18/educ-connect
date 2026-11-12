// ── src/services/mockApi.js ───────────────────────────────────────────────────
// Simulation de tous les appels API avec délais réalistes
// Chaque fonction retourne une Promise qui résout après un délai simulé

import { MOCK_DELAY } from '../config/api'
import {
  mockUsers,
  mockSchools,
  mockPosts,
  mockEvents,
  mockNotifications,
  getUserById,
  getSchoolById,
  getEventById,
  getCurrentUser,
} from '../data/mockData'

// ── Helper : Simuler un délai réseau ─────────────────────────────────────────
const delay = (ms = MOCK_DELAY.medium) =>
  new Promise((resolve) => setTimeout(resolve, ms))

// ── Helper : Données utilisateur depuis localStorage ou mock ─────────────────
const getStoredData = (key, defaultData) => {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : defaultData
  } catch {
    return defaultData
  }
}

const setStoredData = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data))
}

// Initialiser les données dans localStorage si vide
const initStorageWithDefaults = () => {
  if (!localStorage.getItem('edu_posts')) {
    setStoredData('edu_posts', mockPosts)
  }
  if (!localStorage.getItem('edu_events_participants')) {
    setStoredData('edu_events_participants', {})
  }
  if (!localStorage.getItem('edu_notifications')) {
    setStoredData('edu_notifications', mockNotifications)
  }
  if (!localStorage.getItem('edu_post_likes')) {
    setStoredData('edu_post_likes', {})
  }
}

initStorageWithDefaults()

// ══════════════════════════════════════════════════════════════════════════════
// AUTH API
// ══════════════════════════════════════════════════════════════════════════════
export const authMockApi = {
  // Connexion — sélectionner un compte de démo par userId
  login: async (userId) => {
    await delay(MOCK_DELAY.long)
    const user = getUserById(userId)
    if (!user) throw new Error('Utilisateur non trouvé')
    localStorage.setItem('edu_current_user_id', userId)
    localStorage.setItem('edu_auth_token', `mock_token_${userId}_${Date.now()}`)
    return { user, token: `mock_token_${userId}` }
  },

  // Connexion par email/password (pour la vraie connexion mock)
  loginWithCredentials: async (email, password) => {
    await delay(MOCK_DELAY.long)
    const user = mockUsers.find(u => u.email === email && u.password === password)
    if (!user) throw new Error('Email ou mot de passe incorrect')
    localStorage.setItem('edu_current_user_id', user.id)
    localStorage.setItem('edu_auth_token', `mock_token_${user.id}_${Date.now()}`)
    return { user, token: `mock_token_${user.id}` }
  },

  // Déconnexion
  logout: async () => {
    await delay(MOCK_DELAY.short)
    localStorage.removeItem('edu_current_user_id')
    localStorage.removeItem('edu_auth_token')
    return { success: true }
  },

  // Utilisateur courant
  getCurrentUser: async () => {
    await delay(MOCK_DELAY.short)
    const userId = localStorage.getItem('edu_current_user_id')
    if (!userId) return null
    return getUserById(userId) || null
  },

  // Inscription (simulée)
  register: async (data) => {
    await delay(MOCK_DELAY.long)
    // Validation basique
    if (mockUsers.find(u => u.email === data.email)) {
      throw new Error('Cet email est déjà utilisé')
    }
    // Retourner un succès simulé
    return { success: true, message: 'Inscription réussie ! En attente de vérification.' }
  },

  // Vérification email (simulée)
  verifyEmail: async (email, code) => {
    await delay(MOCK_DELAY.medium)
    if (code !== '123456') { // Un code factice pour la démo
      throw new Error('Code incorrect')
    }
    const user = mockUsers[0]
    localStorage.setItem('edu_current_user_id', user.id)
    localStorage.setItem('edu_auth_token', `mock_token_${user.id}_${Date.now()}`)
   return { user, token: `mock_token_${user.id}` }
 },

  // Renvoi de code (simulé)
  resendCode: async (email) => {
    await delay(MOCK_DELAY.medium)
    return { detail: `Un nouveau code a été envoyé à ${email}.` }
  },

  // Mot de passe oublié (simulé)
  forgotPassword: async (email) => {
    await delay(MOCK_DELAY.medium)
    // Sécurisé : ne révèle pas si l'email existe (comme l'API réelle).
    return { success: true, message: `Un email de réinitialisation a été envoyé à ${email}` }
  },

  // Réinitialisation du mot de passe via token (simulé)
  resetPassword: async (token, password, password2) => {
    await delay(MOCK_DELAY.long)
    if (!token) throw new Error('Lien de réinitialisation invalide')
    if (password !== password2) throw new Error('Les mots de passe ne correspondent pas')
    return { detail: 'Votre mot de passe a été réinitialisé. Vous pouvez vous connecter.' }
  },
}

// ══════════════════════════════════════════════════════════════════════════════
// SCHOOLS API
// ══════════════════════════════════════════════════════════════════════════════
export const schoolsMockApi = {
  // Liste avec filtres
  getSchools: async ({ type, ville, domaine, search, featured } = {}) => {
    await delay(MOCK_DELAY.medium)
    let results = [...mockSchools]
    if (type && type !== 'Tous')    results = results.filter(s => s.type === type)
    if (ville && ville !== 'Toutes') results = results.filter(s => s.ville === ville)
    if (domaine && domaine !== 'Tous') results = results.filter(s => s.domaine.includes(domaine))
    if (featured) results = results.filter(s => s.est_featured)
    if (search) {
      const q = search.toLowerCase()
      results = results.filter(s =>
        s.nom.toLowerCase().includes(q) ||
        s.sigle.toLowerCase().includes(q) ||
        s.ville.toLowerCase().includes(q) ||
        s.domaine.toLowerCase().includes(q)
      )
    }
    return results
  },

  // Détail établissement
  getSchoolById: async (id) => {
    await delay(MOCK_DELAY.medium)
    const school = getSchoolById(id)
    if (!school) throw new Error('Établissement non trouvé')
    return school
  },

  // Incrémenter les vues
  incrementViews: async () => {
    await delay(MOCK_DELAY.short)
    return { success: true }
  },

  // Ajouter un avis
  addReview: async (schoolId, { note, commentaire }) => {
    await delay(MOCK_DELAY.long)
    const currentUser = getCurrentUser()
    const newReview = {
      id: `r_${Date.now()}`,
      user: `${currentUser.prenom} ${currentUser.nom.charAt(0)}.`,
      role: currentUser.role,
      note,
      commentaire,
      date: 'À l\'instant',
    }
    return newReview
  },
}

// ══════════════════════════════════════════════════════════════════════════════
// COMMUNITY API
// ══════════════════════════════════════════════════════════════════════════════
export const communityMockApi = {
  getCommunityStats: async (communaute) => {
    await delay(MOCK_DELAY.short)
    const posts = getStoredData('edu_posts', mockPosts).filter(p => p.communaute === communaute)
    const users = getStoredData('edu_users', mockUsers).filter(u => u.role === communaute)
    return {
      membres_inscrits: users.length || (communaute === 'bachelier' ? 12 : 24),
      discussions: posts.length,
      en_ligne: Math.max(1, Math.round((users.length || 10) * 0.2)),
    }
  },
  // Liste des posts par communauté
  getPosts: async (communaute, { tag } = {}) => {
    await delay(MOCK_DELAY.medium)
    let posts = getStoredData('edu_posts', mockPosts)
    posts = posts.filter(p => p.communaute === communaute)
    if (tag && tag !== 'Tous') posts = posts.filter(p => p.tag === tag)
    // Les posts épinglés en premier
    return posts.sort((a, b) => (b.est_epingle ? 1 : 0) - (a.est_epingle ? 1 : 0))
  },

  // Créer un post
  createPost: async ({ communaute, tag, contenu, fichiers = [] }) => {
    await delay(MOCK_DELAY.long)
    const currentUser = getCurrentUser()
    const posts = getStoredData('edu_posts', mockPosts)
    const newPost = {
      id: `post_${Date.now()}`,
      communaute,
      tag,
      auteur_id: currentUser.id,
      contenu,
      fichiers,
      date: new Date().toISOString(),
      temps_relatif: 'À l\'instant',
      nombre_likes: 0,
      likes: [],
      replies: [],
      est_epingle: false,
      signalements: [],
    }
    posts.unshift(newPost)
    setStoredData('edu_posts', posts)
    return newPost
  },

  // Liker / unliker un post
  toggleLike: async (postId) => {
    await delay(MOCK_DELAY.short)
    const currentUser = getCurrentUser()
    const posts = getStoredData('edu_posts', mockPosts)
    const idx = posts.findIndex(p => p.id === postId)
    if (idx === -1) throw new Error('Post non trouvé')

    const post = posts[idx]
    const alreadyLiked = post.likes.includes(currentUser.id)
    if (alreadyLiked) {
      post.likes = post.likes.filter(id => id !== currentUser.id)
      post.nombre_likes = Math.max(0, post.nombre_likes - 1)
    } else {
      post.likes.push(currentUser.id)
      post.nombre_likes += 1
    }
    posts[idx] = post
    setStoredData('edu_posts', posts)
    return { liked: !alreadyLiked, nombre_likes: post.nombre_likes }
  },

  // Répondre à un post
  addReply: async (postId, contenu) => {
    await delay(MOCK_DELAY.medium)
    const currentUser = getCurrentUser()
    const posts = getStoredData('edu_posts', mockPosts)
    const idx = posts.findIndex(p => p.id === postId)
    if (idx === -1) throw new Error('Post non trouvé')

    const reply = {
      id: `rep_${Date.now()}`,
      auteur_id: currentUser.id,
      contenu,
      date: 'À l\'instant',
      likes: 0,
    }
    posts[idx].replies.push(reply)
    setStoredData('edu_posts', posts)
    return reply
  },

  // Signaler un post
  reportPost: async () => {
    await delay(MOCK_DELAY.medium)
    return { success: true, message: 'Signalement envoyé. Notre équipe va examiner le contenu.' }
  },
}

// ══════════════════════════════════════════════════════════════════════════════
// EVENTS API
// ══════════════════════════════════════════════════════════════════════════════
export const eventsMockApi = {
  // Liste avec filtres
  getEvents: async ({ type, ville, search } = {}) => {
    await delay(MOCK_DELAY.medium)
    let results = [...mockEvents]
    if (type && type !== 'Tous')    results = results.filter(e => e.type === type)
    if (ville && ville !== 'Toutes') results = results.filter(e => e.lieu.includes(ville))
    if (search) {
      const q = search.toLowerCase()
      results = results.filter(e =>
        e.titre.toLowerCase().includes(q) ||
        e.etablissement_nom.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q)
      )
    }
    return results.filter(e => e.statut === 'approved')
  },

  // Détail événement
  getEventById: async (id) => {
    await delay(MOCK_DELAY.medium)
    const event = getEventById(id)
    if (!event) throw new Error('Événement non trouvé')
    return event
  },

  // Participer / annuler participation
  toggleParticipation: async (eventId) => {
    await delay(MOCK_DELAY.medium)
    const currentUser = getCurrentUser()
    const participants = getStoredData('edu_events_participants', {})

    if (!participants[eventId]) participants[eventId] = []
    const isParticipating = participants[eventId].includes(currentUser.id)

    if (isParticipating) {
      participants[eventId] = participants[eventId].filter(id => id !== currentUser.id)
    } else {
      participants[eventId].push(currentUser.id)
    }
    setStoredData('edu_events_participants', participants)
    return { participating: !isParticipating, count: participants[eventId].length }
  },

  // Vérifier si on participe à un événement
  isParticipating: (eventId) => {
    const currentUser = getCurrentUser()
    const participants = getStoredData('edu_events_participants', {})
    return participants[eventId]?.includes(currentUser.id) || false
  },

  // Ajouter un commentaire sur un événement
  addComment: async (eventId, contenu) => {
    await delay(MOCK_DELAY.medium)
    const currentUser = getCurrentUser()
    return {
      id: `ec_${Date.now()}`,
      user_id: currentUser.id,
      contenu,
      date: 'À l\'instant',
      likes: 0,
    }
  },
}

// ══════════════════════════════════════════════════════════════════════════════
// NOTIFICATIONS API
// ══════════════════════════════════════════════════════════════════════════════
export const notificationsMockApi = {
  // Récupérer les notifications de l'utilisateur courant
  getNotifications: async () => {
    await delay(MOCK_DELAY.short)
    const currentUser = getCurrentUser()
    const stored = getStoredData('edu_notifications', mockNotifications)
    return stored.filter(n => n.user_id === currentUser.id)
  },

  // Marquer une notification comme lue
  markAsRead: async (notifId) => {
    await delay(MOCK_DELAY.short)
    const stored = getStoredData('edu_notifications', mockNotifications)
    const idx = stored.findIndex(n => n.id === notifId)
    if (idx !== -1) {
      stored[idx].est_lue = true
      setStoredData('edu_notifications', stored)
    }
    return { success: true }
  },

  // Marquer toutes comme lues
  markAllAsRead: async () => {
    await delay(MOCK_DELAY.short)
    const currentUser = getCurrentUser()
    const stored = getStoredData('edu_notifications', mockNotifications)
    const updated = stored.map(n =>
      n.user_id === currentUser.id ? { ...n, est_lue: true } : n
    )
    setStoredData('edu_notifications', updated)
    return { success: true }
  },

  // Compter les non-lues
  getUnreadCount: () => {
    const currentUser = getCurrentUser()
    const stored = getStoredData('edu_notifications', mockNotifications)
    return stored.filter(n => n.user_id === currentUser.id && !n.est_lue).length
  },
}

// ══════════════════════════════════════════════════════════════════════════════
// PROFILE API
// ══════════════════════════════════════════════════════════════════════════════
export const profileMockApi = {
  // Récupérer profil de l'utilisateur courant
  getProfile: async () => {
    await delay(MOCK_DELAY.short)
    return getCurrentUser()
  },

  // Mettre à jour le profil
  updateProfile: async (data) => {
    await delay(MOCK_DELAY.long)
    // En mode mock, on sauvegarde dans localStorage
    const currentUserId = localStorage.getItem('edu_current_user_id')
    const profileKey = `edu_profile_${currentUserId}`
    const existing = getStoredData(profileKey, getCurrentUser())
    const updated = { ...existing, ...data }
    setStoredData(profileKey, updated)
    return updated
  },
}
