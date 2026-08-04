# EduConnect — Mémoire de suivi (PROGRESS)

> Journal de bord du chantier de stabilisation → tests → push → déploiement.
> Chaîne d'agents conceptuels : QA-Tester · Backend-Dev · Frontend-Dev · Architecte/PO · DevOps
> Règle : chaque phase s'arrête pour signaler son rendu et attend la validation avant la suivante.

---

## Décisions validées (Phase 0)
- **Monorepo** : frontend (`src/`) + backend (`backend/`) dans un seul dépôt.
- **Déploiement cible** : frontend → **Vercel** ; backend → **Render** ; Cloudflare envisagé (DNS/edge).
- **Base de données** : **SQLite conservé** (pas de migration PostgreSQL).
- **Rôles conceptuels** uniquement (pas de skill/plugin dédié).
- **Doublon `educ-connect/`** : à **supprimer** (inactif).
- **Branche de travail** : `fix/stabilisation-app` (créée depuis `main`, modifications non commitées reportées).

## Dépôt distant
- `origin` → https://github.com/ornellakoutiebou18/educ-connect.git (branche par défaut `main`)

## Environnement vérifié
- Backend venv : `.venv\Scripts\python.exe` — Python 3.13.7, Django 6.0.4, DRF 3.17.1
- Frontend : Node v24.11.1, Vite 8 — `npm run build` OK (1855 modules)
- `python manage.py check` → OK (no issues)
- `python manage.py showmigrations` → toutes appliquées `[X]`

### Modifications non commitées reportées sur la branche (à valider/committer)
- `src/App.jsx` : routes `/school-pub` et `/school-pub/:id` passées en accès public (ProtectedRoute retiré).
- `src/store/authStore.js` : ajout du state `registrationData` ; `register()` met désormais `isAuthenticated=true` + `currentUser`.
- `src/pages/register-steps/*` (Step1→4) : ajustements du flot d'inscription multi-étapes.
- `src/services/realApi.js` : +4 lignes (à confirmer).

---

## Inventaire des pages / routes (frontend, depuis `src/constants/routes.js` + `src/App.jsx`)

### Pages publiques (3)
| Route | Page | Accès |
|---|---|---|
| `/` | LandingPage | public |
| `/login` | LoginPage | public |
| `/forgot-password` | ForgotPasswordPage | public |

### Inscription multi-étapes (4)
| Route | Page |
|---|---|
| `/register` | Step1Role |
| `/register/informations` | Step2Informations |
| `/register/verification` | Step3Verification |
| `/register/confirmation` | Step4Confirmation |

### Pages utilisateur protégées (11)
| Route | Page | Rôle requis |
|---|---|---|
| `/dashboard` | DashboardPage | bachelier / etudiant |
| `/school-pub` | SchoolPubPage | public (modif en cours) |
| `/school-pub/:id` | SchoolPubDetailPage | public (modif en cours) |
| `/community/bacheliers` | CommunityPage (type=bachelier) | bachelier / etudiant |
| `/community/etudiants` | CommunityPage (type=etudiant) | etudiant |
| `/events` | EventsPage | connecté |
| `/events/:id` | EventDetailPage | connecté |
| `/chat` | ChatPage | connecté |
| `/chat/:conversationId` | ChatPage | connecté |
| `/chat/invitations` | InvitationsPage | connecté |
| `/profile` | ProfilePage | connecté |
| `/profile/edit` | ProfileEditPage | connecté |
| `/notifications` | NotificationsPage | connecté |

(Redirections : `/community` → bacheliers ; `/invitations` → `/chat/invitations` ; `*` → accueil.)

### Pages admin protégées (6)
| Route | Page | Rôle |
|---|---|---|
| `/admin` | AdminDashboard | admin |
| `/admin/users` | AdminUsers | admin |
| `/admin/schools` | AdminSchools | admin |
| `/admin/events` | AdminEvents | admin |
| `/admin/moderation` | AdminModeration | admin |
| `/admin/statistics` | AdminStatistics | admin |

**Total : 24 routes → 21 composants** (CommunityPage partagé pour 2 routes ; ChatPage partagé pour 2 routes).

---

## Anomalies connues (issues de l'analyse initiale) — à traiter Phases 2-4

### Backend
- [ ] `channels` absent de `INSTALLED_APPS` ; pas de `ASGI_APPLICATION` / `CHANNEL_LAYERS` ; `/ws` non routé → WS chat KO.
- [ ] Route Events mismatch : backend expose `participer`, front appelle `participate` → 404.
- [ ] Action Events `comments` absente côté backend (front appelle `/events/{id}/comments/`) → 404.
- [ ] `notifications` : pas d'app ni d'endpoint ; `notifApi` réel = vide `{}`.
- [ ] Logout JWT blacklist : `rest_framework_simplejwt.token_blacklist` absent de `INSTALLED_APPS` → refresh reste valide.
- [ ] `requirements.txt` manquant.
- [ ] `asgi.py`/`wsgi.py` utilisent `educonnect_backend.settings` au lieu de `config.educonnect_backend.settings` (wsgi/asgi cassés en production).

### Frontend
- [ ] `notifApi` réel non implémenté (TODO).
- [ ] `profileApi` réel non implémenté (TODO) alors que `/auth/me` existe.
- [ ] Routes events `toggleParticipation`/`addComment` à réaligner.
- [ ] Gestion d'erreurs 401/403/404 silencieuse.
- [ ] Doublon `educ-connect/` inactif → à supprimer.

---

## Journal des phases

### Phase 0 — Setup (TERMINÉ)
- [x] Branche `fix/stabilisation-app` créée depuis `main`.
- [x] Modifications non commitées reportées sur la branche (à inspecter + committer proprement).
- [x] Inventaire routes/pages établi (24 routes / 21 composants).
- [x] Environnement vérifié (venv Django, Node/Vite, migrations OK).
- [x] Mémoire `docs/PROGRESS.md` initialisée.
- [x] Validation user → attente feu vert pour Phase 1.

Rendu : mémoire initialisée, inventaire complet, env OK.

---

### Phase 1 — Audit QA (À VENIR)
### Phase 2 — Corrections backend (À VENIR)
### Phase 3 — Corrections frontend (À VENIR)
### Phase 4 — Arbitrage fonctionnel (À VENIR)
### Phase 5 — Tests finaux (À VENIR)
### Phase 6 — Git & push (À VENIR)
### Phase 7 — Déploiement (À VENIR)
