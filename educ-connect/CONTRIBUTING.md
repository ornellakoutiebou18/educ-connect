# 🤝 CONTRIBUTING — EduConnect Frontend

Bienvenue dans le projet **EduConnect Frontend** ! Ce guide explique comment contribuer, intégrer le backend Django, et respecter les conventions du projet.

---

## 📦 Stack technique

| Outil | Version | Rôle |
|-------|---------|------|
| React | 18+ | UI Library |
| Vite | 5+ | Build tool + Dev server |
| Zustand | 4+ | State management global |
| React Router | 6+ | Routing SPA |
| Lucide React | latest | Icônes |
| TailwindCSS | 3+ | Styles utilitaires |

---

## 🚀 Démarrer en développement

```bash
# 1. Cloner le projet
git clone https://github.com/your-org/educonnect-frontend.git
cd educonnect-frontend

# 2. Installer les dépendances
npm install

# 3. Lancer le serveur de développement
npm run dev
```

Le serveur démarre sur [http://localhost:5173](http://localhost:5173).

---

## 🔧 Variables d'environnement

Créer un fichier `.env.local` à la racine :

```env
# Mode mock (true = localStorage, false = vrai backend)
VITE_USE_MOCK_API=true

# URL du backend Django REST Framework
VITE_API_URL=http://localhost:8000/api/v1

# URL WebSocket Django Channels
VITE_WS_URL=ws://localhost:8000/ws

# Délai simulé en ms (pour le mock)
VITE_MOCK_DELAY_SHORT=200
VITE_MOCK_DELAY_MEDIUM=600
VITE_MOCK_DELAY_LONG=1200
```

Pour se connecter au vrai backend :
```env
VITE_USE_MOCK_API=false
VITE_API_URL=https://api.educonnect.bf/api/v1
VITE_WS_URL=wss://api.educonnect.bf/ws
```

---

## 🏗️ Architecture du projet

```
src/
├── assets/              # Images, logos, icônes statiques
├── components/          # Composants réutilisables
│   ├── chat/            # ConversationList, MessageBubble, ChatInput, InvitationCard
│   ├── community/       # PostCard, CreatePostForm, ThreadReply, PinnedMessage, ReportButton
│   ├── events/          # EventCard, EventCalendar, ParticipateButton, EventFilters
│   ├── school/          # SchoolCard, SchoolFilters, SchoolStats
│   ├── ui/              # Composants UI génériques (Button, Badge, Modal...)
│   ├── Navbar.jsx        # Barre navigation supérieure (avec NotificationBell)
│   ├── NotificationBell.jsx  # Cloche notifications dropdown
│   ├── ProtectedRoute.jsx    # Guard de routes (rôles)
│   └── Sidebar.jsx      # Menu latéral responsive
├── config/
│   └── api.js           # Configuration (USE_MOCK_API, BASE_URL, timeouts)
├── constants/
│   └── routes.js        # Toutes les routes centralisées + ROLES + ROLE_REDIRECTS
├── data/
│   ├── mockData.js      # Données de test (users, schools, events, posts, notifs)
│   └── mockChat.js      # Données chat (users, invitations, messages)
├── hooks/
│   └── useAuth.js       # Hook custom — expose user, isAdmin, isBachelier, etc.
├── layouts/
│   ├── AuthLayout.jsx   # Layout pages publiques (login, register)
│   ├── UserLayout.jsx   # Layout pages utilisateur (Navbar + Sidebar)
│   └── AdminLayout.jsx  # Layout pages admin
├── pages/
│   ├── LandingPage.jsx  # Page d'accueil publique
│   ├── auth/            # LoginPage, ForgotPasswordPage
│   ├── register-steps/  # Step1Role → Step4Confirmation
│   ├── user/            # Dashboard, SchoolPub, Community, Events, Chat, Profile...
│   └── admin/           # AdminDashboard, AdminUsers, AdminSchools, AdminEvents...
├── services/
│   ├── api.js           # Point d'entrée unique — switch mock/réel automatique
│   └── mockApi.js       # Toutes les implémentations mock avec localStorage
├── store/
│   └── authStore.js     # Zustand store — Auth + Chat state + actions
└── utils/               # Fonctions utilitaires
```

---

## 🔄 Passer du mode Mock au vrai Backend

### 1. Modifier la config

Dans `src/config/api.js`, mettre `USE_MOCK_API` à `false` (ou via `.env.local`) :

```javascript
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false'
```

### 2. Implémenter les APIs réelles dans `api.js`

Le fichier `src/services/api.js` exporte :

```javascript
export const authApi    = USE_MOCK_API ? authMockApi    : realAuthApi
export const schoolsApi = USE_MOCK_API ? schoolsMockApi : realSchoolsApi
// ... etc
```

Créer les implémentations réelles avec Axios :

```javascript
// src/services/realApi.js (à créer)
import axios from 'axios'
import { API_BASE_URL } from '../config/api'

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
})

// Injecter le token JWT automatiquement
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('edu_auth_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Gérer le refresh token automatique
client.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      // Tenter refresh → sinon logout
    }
    return Promise.reject(err)
  }
)

export const realAuthApi = {
  login: async (userId) => {
    // Pour demo seulement — en prod: loginWithCredentials
    throw new Error('Mode démo non disponible avec le vrai backend')
  },
  loginWithCredentials: async (email, password) => {
    const { data } = await client.post('/auth/login/', { email, password })
    localStorage.setItem('edu_auth_token', data.access)
    localStorage.setItem('edu_refresh_token', data.refresh)
    return { user: data.user, token: data.access }
  },
  logout: async () => {
    const refresh = localStorage.getItem('edu_refresh_token')
    await client.post('/auth/logout/', { refresh })
    localStorage.removeItem('edu_auth_token')
    localStorage.removeItem('edu_refresh_token')
    return { success: true }
  },
  getCurrentUser: async () => {
    const { data } = await client.get('/auth/me/')
    return data
  },
  register: async (formData) => {
    const { data } = await client.post('/auth/register/', formData)
    return data
  },
  forgotPassword: async (email) => {
    const { data } = await client.post('/auth/forgot-password/', { email })
    return data
  },
}
```

### 3. WebSocket (temps réel)

Créer `src/services/websocket.js` selon la spec dans `WEBSOCKET_SPEC.md`.

---

## 📝 Convention de nommage

| Type | Convention | Exemple |
|------|-----------|---------|
| Composants React | PascalCase | `SchoolCard.jsx` |
| Hooks | camelCase, préfixe `use` | `useAuth.js` |
| Stores Zustand | camelCase, préfixe `use`, suffixe `Store` | `authStore.js` |
| Pages | PascalCase + suffixe `Page` | `DashboardPage.jsx` |
| Constantes | SCREAMING_SNAKE_CASE | `ROUTES.DASHBOARD` |
| Fonctions | camelCase | `handleSubmit`, `fetchData` |
| Variables CSS / Tailwind | kebab-case | `bg-blue-600` |

---

## 🎨 Guide de style UI

### Couleurs système

| Usage | Classe Tailwind | Hex |
|-------|---------------|-----|
| Primary | `blue-600` | `#2563EB` |
| Primary light | `blue-50` | `#EFF6FF` |
| Success | `emerald-500` | `#10B981` |
| Warning | `amber-500` | `#F59E0B` |
| Danger | `rose-500` | `#F43F5E` |
| Background dark | `#0B0F1A` | Sidebar, hero |
| Surface | `white` | Cards |
| Border | `slate-100` | Séparateurs |

### Composants standardisés

**Bouton primaire :**
```jsx
<button className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-5 py-2.5 rounded-2xl transition">
  Action
</button>
```

**Card :**
```jsx
<div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm">
  ...
</div>
```

**Badge de rôle :**
```jsx
<span className="bg-blue-500/20 border border-blue-500/30 text-blue-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
  Bachelier
</span>
```

**Input :**
```jsx
<input className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition" />
```

---

## 🔐 Gestion des rôles

Les rôles sont définis dans `src/constants/routes.js` :

```javascript
export const ROLES = {
  BACHELIER:     'bachelier',
  ETUDIANT:      'etudiant',
  ETABLISSEMENT: 'etablissement',
  ADMIN:         'admin',
}
```

Utiliser `ProtectedRoute` pour protéger les routes :

```jsx
<Route path="/admin" element={
  <ProtectedRoute requiredRole={ROLES.ADMIN}>
    <AdminDashboard />
  </ProtectedRoute>
} />
```

Le hook `useAuth` expose les helpers :

```javascript
const { user, isAdmin, isBachelier, isEtudiant, isEtablissement, isVerified } = useAuth()
```

---

## 🧪 Comptes de démo

En mode mock, les comptes suivants sont disponibles à la connexion :

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Bachelier | alima@educonnect.bf | `demo123` |
| Étudiant | ibrahim@educonnect.bf | `demo123` |
| Établissement | bit@educonnect.bf | `demo123` |
| Admin | admin@educonnect.bf | `admin123` |

---

## 📋 Flux de données

```
Composant React
    ↓ appelle
src/services/api.js  (switch mock/réel)
    ↓ USE_MOCK_API=true         ↓ USE_MOCK_API=false
src/services/mockApi.js     src/services/realApi.js
    ↓                               ↓
localStorage               Axios → Django REST API
```

---

## 🔁 Workflow Git

```bash
# Créer une branche pour votre feature
git checkout -b feature/mon-module

# Commits atomiques et descriptifs
git commit -m "feat(chat): add real-time typing indicator"
git commit -m "fix(auth): handle expired token refresh"
git commit -m "style(sidebar): connect user card to auth store"

# Pousser et créer une Pull Request
git push origin feature/mon-module
```

### Format des commits

```
<type>(<scope>): <description courte>

Types: feat | fix | style | refactor | docs | test | chore
Scopes: auth | chat | community | events | school | admin | profile | ui
```

---

## 📁 Fichiers de documentation

| Fichier | Contenu |
|---------|---------|
| `API_SPEC.md` | Tous les endpoints REST (Django DRF) |
| `WEBSOCKET_SPEC.md` | Protocole WebSocket (Django Channels) |
| `CONTRIBUTING.md` | Ce fichier — guide contribution |

---

## ❓ Questions fréquentes

**Q: Comment ajouter une nouvelle page ?**
1. Créer `src/pages/user/MaNouvellePage.jsx` avec `<UserLayout>` comme wrapper
2. Ajouter la route dans `src/constants/routes.js`
3. Importer et déclarer la route dans `src/App.jsx`

**Q: Comment utiliser les données mock ?**  
Voir `src/data/mockData.js` — modifier ou ajouter des entrées dans les tableaux.

**Q: Comment tester une API backend ?**  
Passer `VITE_USE_MOCK_API=false` dans `.env.local` et lancer le backend Django localement sur le port 8000.

**Q: Comment gérer l'état global ?**  
Utiliser `useAuthStore` pour l'auth et le chat. Pour les autres modules, préférer le state local (`useState`) ou des stores Zustand dédiés.

---

*Documentation générée le 12 Juin 2026 — EduConnect Frontend Team*
