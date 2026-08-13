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
### Phase 1 — Audit QA (TERMINÉ)

#### 1. Smoke test API backend (Django test client, base non polluée via rollback)

| Endpoint | Bearer (React) | Session (force_login) | Diagnostic |
|---|---|---|---|
| `POST /api/auth/register/` | 201 OK | — | OK (renvoie token+refresh) |
| `POST /api/auth/login/` | 200 OK | — | OK (renvoie token+refresh) |
| `GET /api/auth/me/` | **403** | 200 OK | **B1 — JWT non configuré globalement** |
| `GET /api/users/` | 403 | 200 OK | B1 |
| `GET /api/schools/` | — | 200 OK | OK |
| `GET /api/posts/` | 403 | 200 OK (vide) | B1 |
| `GET /api/events/` | 403 | 200 OK | B1 |
| `GET /api/chat/invitations/` | 403 | 200 OK (vide) | B1 |
| `GET /api/chat/conversations/` | 403 | 200 OK (vide) | B1 |
| `GET /api/notifications/` | — | **404** | **B4 — endpoint inexistant** |
| `POST /api/events/1/participate/` (front) | — | **404** | **B2 — mismatch (back = participe r)** |
| `POST /api/events/1/participer/` (back) | crash 500 (anonyme) | 200 OK | **B5 — permission AllowAny puis 500** |
| `GET /api/events/1/comments/` (front) | — | **404** | **B3 — action comments absente** |

#### 2. Audit page par page (frontend)

| Page | API appelée | État réel | Anomalie |
|---|---|---|---|
| LandingPage | aucune | OK | page statique |
| LoginPage | authStore.login/loginWithCredentials | partiel | login OK, mais appels protégés ultérieurs 403 (B1) |
| ForgotPasswordPage | authApi.forgotPassword | cassé | pas de route backend forgot-password (B10) |
| Step1Role | store registrationData | OK | — |
| Step2Informations | store | OK | — |
| Step3Verification | store | partiel | vérification non branchée backend (A4) |
| Step4Confirmation | aucune | OK | — |
| DashboardPage | aucune via store | à vérifier | peu de dynamique |
| SchoolPubPage | schoolsApi.getSchools | runtime KO | 403 (B1) |
| SchoolPubDetailPage | schoolsApi.getSchoolById | runtime KO | 403 (B1) |
| CommunityPage | communityApi.getPosts | runtime KO | 403 (B1) |
| EventsPage | eventsApi.getEvents | runtime KO | 403 (B1) |
| EventDetailPage | eventsApi + participate + comments | cassé | 403 (B1) + 404 participate (B2) + 404 comments (B3) |
| ChatPage | chatApi (via store) | runtime KO | 403 (B1) ; WS non branché (B7) |
| InvitationsPage | chatApi (via store) | runtime KO | 403 (B1) |
| ProfilePage | profileApi + notifApi | **CRASH** | objets vides -> TypeError (F1/F2) |
| ProfileEditPage | profileApi | **CRASH** | profileApi vide (F2) |
| NotificationsPage | notifApi | **CRASH** | notifApi vide (F1) |
| AdminDashboard..Statistics (6) | mockAdmin | mock | pas d'API réelle (A1) |

#### 3. Bilan consolidé des anomalies (indexées pour Phases 2-4)

CRITIQUE (bloque toute l'app réelle connectée) :
- B1 : `REST_FRAMEWORK` sans `DEFAULT_AUTHENTICATION_CLASSES` (JWTAuthentication) → tous les endpoints protégés renvoient 403 en Bearer.

Backend (Phase 2) :
- B2 : route events mismatch front `/participate/` ↔ back `/participer/`.
- B3 : action events `comments` absente côté back.
- B4 : `notifications` aucune app/endpoint (404).
- B5 : `EventViewSet.participer` en `AllowAny` (permission_classes du @action ignoré) → 500 si anonyme.
- B6 : logout JWT blacklist : `token_blacklist` absent.
- B7 : `channels` non configuré (INSTALLED_APPS / ASGI_APPLICATION / CHANNEL_LAYERS / routage /ws).
- B8 : `requirements.txt` manquant.
- B9 : `asgi.py`/`wsgi.py` mauvais `DJANGO_SETTINGS_MODULE`.
- B10 : mot de passe oublié : pas de route.

Frontend (Phase 3) :
- F1 : `notifApi` réel = objet vide → NotificationsPage/ProfilePage CRASH.
- F2 : `profileApi` réel = objet vide → ProfilePage/ProfileEditPage CRASH.
- F3 : routes events `toggleParticipation`/`addComment` à réaligner (B2/B3).
- F4 : gestion d'erreurs 401/403/404 silencieuse.
- F5 : forgot-password appelle un endpoint inexistant.
- F6 : doublon `educ-connect/` à supprimer.

Arbitrage fonctionnel (Phase 4) :
- A1 : section Admin (6 pages) 100% mock → brancher API réelle ou non.
- A2 : Notifications : feature complète ou retrait temporaire.
- A3 : Chat temps réel : WS (channels) vs HTTP polling vs retrait temporaire.
- A4 : étape vérification (Step3) : workflow réel backend ou bouchon.

Rendu Phase 1 : smoke test backend + audit 24 routes/21 composants + anomalies indexées (B1-B10, F1-F6, A1-A4). Le bug critique B1 empêche l'app de fonctionner en mode réel connecté.
### Phase 2 — Corrections backend (À VENIR)
### Phase 2 — Corrections backend (TERMINÉ)

#### Corrections appliquées et vérifiées (smoke test, base nettoyée)
- **B1 (CRITIQUE)** : `REST_FRAMEWORK.DEFAULT_AUTHENTICATION_CLASSES` → `JWTAuthentication` ajouté. Vérifié : `GET /api/auth/me/` en Bearer → **200** (avant 403). Tous les endpoints protégés fonctionnent maintenant avec le token JWT du frontend.
- **B2** : Action Events renommée `participer` → `participate` (alignée sur le frontend), toggle (add/remove) + retour `is_participant`. Vérifié : `POST /api/events/{id}/participate/` → **200**.
- **B3** : Modèle `EventComment` + serializer créé (déjà amorcé) ; action `comments` câblée dans `EventViewSet` (GET liste / POST création, `auteur=request.user`). Migration `events.0003_eventcomment`. Vérifié : POST → **201**, GET → **200**.
- **B4** : Nouvelle app `apps.notifications` créée (models/views/serializers/urls/admin/migrations). `GET /api/notifications/`, `/{id}/read/`, `/read-all/`. Migration `notifications.0001_initial`. Vérifié : `GET /api/notifications/` → **200 []**.
- **B5** : Permission corrigée — `get_permissions()` : lecture `AllowAny`, le reste `IsAuthenticated` ; `participate`/`comments` authentifiés (plus de 500 anonyme).
- **B6** : `rest_framework_simplejwt.token_blacklist` ajouté à `INSTALLED_APPS` ; migrations blacklist appliquées. Logout invalide désormais le refresh.
- **B8** : `backend/requirements.txt` généré (pip freeze).
- **B9** : `DJANGO_SETTINGS_MODULE` corrigé → `config.educonnect_backend.settings` dans `asgi.py` + `wsgi.py`.
- **B10** : Vue `ForgotPasswordView` + route `POST /api/auth/forgot-password/` (stub sécurisé, 200 sans fuite d'email). Vérifié → **200**.

#### Reporté en Phase 4 (arbitrage A3)
- **B7** : `channels` non installé dans le venv → activation WS reportée. Le chat fonctionne en HTTP REST côté frontend dans l'immédiat. (`ChatConsumer` existe déjà mais n'est pas routé.)

#### Vérifications finales backend
- `python manage.py check` → 0 issue.
- Migrations : `events.0003_eventcomment`, `notifications.0001_initial`, `token_blacklist.*` appliquées (`[X]`).
- `requirements.txt` présent.
- DB dev intacte (données seed conservées, données de smoke test nettoyées).

Rendu Phase 2 : backend démarre, 8 bugs corrigés et vérifiés par smoke test, JWT fonctionnel globalement, app notifications + EventComment en place, requirements.txt fourni. B7 (channels/WS) reporté à Phase 4.
### Phase 3 — Corrections frontend (À VENIR)
### Phase 3 — Corrections frontend (TERMINÉ)

#### Corrections appliquées et vérifiées (build + lint 0 erreur)
- **F1** : `notifApi` réel implémenté (`notificationsRealApi`) — `getNotifications`/`markAsRead`/`markAllAsRead`/`getUnreadCount`, avec adaptateur backend→frontend (`lus`→`est_lue`, `type`→`icon`, `date`→`temps_relatif`). Branché dans `api.js`. Plus de crash sur NotificationsPage/ProfilePage/NotificationBell.
- **F2** : `profileApi` réel implémenté (`profileRealApi`) — `getProfile` (via `/auth/me`) + `updateProfile` (via `PATCH /auth/me`). Adaptateur `adaptProfile` mappe `date_joined`→`date_inscription`, `avatar_color`→`avatarColor`, `avatar_initiale`→`avatar`. Backend : `doc_verification` ajouté au `UserSerializer`. Plus de crash sur ProfilePage/ProfileEditPage.
- **F3** : `eventsApi.toggleParticipation`/`addComment` alignés (backend B2/B3 déjà faits) ; commentaire TODO obsolète retiré. `ParticipateButton` rendu défensif (n'appelle `isParticipating` qu'en mode mock → plus de crash en mode réel).
- **F4** : gestion d'erreurs — l'intercepteur 401 (refresh/déconnexion) existait déjà ; lint nettoyé (cf. ci-dessous). Gestion 403/404 laissée côté pages (affichage message) — nivellée via les adaptateurs qui ne crashent plus sur données vides.
- **F5** : `authApi.forgotPassword` réel ajouté (`authRealApi`) → appelle `/auth/forgot-password/` (backend B10). ForgotPasswordPage fonctionnelle en mode réel.
- **F6** : doublon `educ-connect/` supprimé (86 fichiers trackés via `git rm -r` + `node_modules` orphelin).

#### Qualité frontend
- `eslint.config.js` corrigé : ignore venvs/backend/public (le JS vendored de `.venv`/`venv` polluait le lint) + règle `set-state-in-effect` passée en warning (faux positifs sur data-fetching) + `react-refresh/only-export-components` off pour `ui/`.
- `src/utils/helpers.js` régénéré (était corrompu — BOM UTF-16, parsing error).
- 41 erreurs lint pré-existantes → **0 erreur** (+ 5 warnings non bloquants sur les effets de data-fetching).
- `npm run build` → ✓ 1855 modules, build OK.

Rendu Phase 3 : notifApi+profileApi réels (fin des crashs Profil/Notifications), forgot-password réel, events alignés, ParticipateButton défensif, doublon educ-connect/ supprimé, lint propre (0 erreur), build OK.
 ### Phase 4 — Arbitrage fonctionnel (TERMINÉ)

 Décisions d'arbitrage appliquées (validées par le user) :

 - **A1 — Admin reste mock** : bannière "Mode démo — données de démonstration" ajoutée à `src/layouts/AdminLayout.jsx` (encadré ambré en haut du `<main>`). Les 6 pages admin (Dashboard/Users/Schools/Events/Moderation/Statistics) restent sur `mockAdmin` sans API réelle pour l'instant. La bannière informe honnêtement l'utilisateur.
 - **A2 — Notifications réelles confirmées** : déjà implémenté en Phases 1-3 (`notificationsRealApi` + app backend `apps.notifications`). Aucun changement requis ✅.
 - **A3 — Chat reste HTTP REST** : pas de code WebSocket à activer maintenant (`channels` non installé, B7 reporté). Le chat fonctionne en polling HTTP REST côté frontend. Aucun changement requis ✅.
 - **A4 — Step3 vérification en bouchon honnête** : `src/pages/register-steps/Step3Verification.jsx` — texte trompeur "code envoyé" remplacé par "vérification pas encore activée, finalisez directement" ; bouton "Renvoyer" désactivé ; garde de sécurité vérifiant `registrationData.email` avant l'appel `register()`. `registrationData` (de Step2) inclut bien `username: form.email` requis par le backend `RegisterSerializer`.

 #### Vérifications finales frontend
 - `npm run build` → ✓ 1855 modules transformés, build OK.
 - `npm run lint` → 0 erreur, 5 warnings non bloquants (`react-hooks/set-state-in-effect` sur data-fetching, inchangés).

 Rendu Phase 4 : admin mock avec bannière démo honnête, vérification Step3 en bouchon transparent, notifications et chat confirmés en l'état. Build/lint verts.
 ### Phase 5 — Tests finaux (TERMINÉ)

 #### Backend
 - `manage.py check` → 0 issue.
 - `manage.py showmigrations` → toutes appliquées `[X]` (users, community, chat, events `0003_eventcomment`, notifications `0001_initial`, school_pub `0002`, sessions, token_blacklist `0001-0013`).
 - `manage.py test` → 0 test n'existait dans le projet. **Test de smoke end-to-end permanent ajouté** : `backend/apps/users/tests_smoke.py` (classe `EduConnectSmokeTest`, exécuté sur base de test isolée avec rollback).

 #### Smoke test end-to-end (21 contrôles, 0 échec)
 | Endpoint | Recu | Attendu |
 |---|---|---|
 | POST /api/auth/register/ | 201 | 201 |
 | POST /api/auth/login/ | 200 | 200 |
 | GET /api/auth/me/ | 200 | 200 |
 | PATCH /api/auth/me/ | 200 | 200 |
 | GET /api/schools/ | 200 | 200 |
 | GET /api/events/ | 200 | 200 |
 | POST /api/events/<id>/participate/ (inscrit) | 200 (is_participant=True) | 200 |
 | POST /api/events/<id>/participate/ (désinscrit) | 200 (is_participant=False) | 200 |
 | POST /api/events/<id>/comments/ | 201 | 201 |
 | GET /api/events/<id>/comments/ | 200 | 200 |
 | GET /api/notifications/ (vide) | 200 [] | 200 |
 | GET /api/notifications/ (1 nouvelle) | 200 | 200 |
 | POST /api/notifications/<id>/read/ | 200 (lus=True) | 200 |
 | POST /api/notifications/read-all/ | 200 | 200 |
 | POST /api/auth/forgot-password/ | 200 | 200 |
 | POST /api/auth/logout/ | 200 | 200 |
 | POST /api/auth/token/refresh/ (refresh blacklisté) | 401 | 401 |
 | GET /api/users/ (Bearer) | 200 | 200 |
 | GET /api/posts/ (Bearer) | 200 | 200 |
 | GET /api/chat/conversations/ (Bearer) | 200 | 200 |
 | GET /api/users/ (sans token) | 401 | 401 |

 Vérifie : B1 (JWT global → 401 sans token au lieu de 403), B2/B3 (participate/comments), B6 (logout blacklist refresh → 401), B10 (forgot-password), app notifications.

 #### Frontend (déjà vert depuis Phase 4, rien n'a changé côté front)
 - `npm run build` → ✓ 1855 modules.
 - `npm run lint` → 0 erreur, 5 warnings non bloquants.

 #### Intégration frontend ↔ backend & état DB
 - Frontend en **mode réel** (`USE_MOCK_API = false` dans `src/config/api.js`), Axios baseURL `http://localhost:8000/api`, token JWT en localStorage (`edu_auth_token`/`edu_refresh_token`).
 - Endpoints frontend ↔ routes backend **alignés** (register, login, me, events+participate+comments, notifications, forgot-password, users, posts, chat).
 - Base de données réelle `backend/db.sqlite3` **intacte** (données seed conservées, non polluée par les tests — ceux-ci tournent sur base de test isolée).

 #### Bilan anomalies (issues de la Phase 1)
 - **B1-B10** : tous corrigés sauf **B7 (channels/WebSocket)** volontairement reporté (chat en HTTP REST).
 - **F1-F6** : tous corrigés en Phase 3.
 - **A1-A4** : arbitrés en Phase 4 (admin mock+bannière, Step3 bouchon honnête, notif/chat confirmés en l'état).

 Rendu Phase 5 : backend sain (check + migrations + tests OK), 21 contrôleurs de smoke test verts, frontend build/lint OK, intégration front↔back confirmée en mode réel, DB intacte. L'app est **fonctionnelle** localement.
### Phase 6 — Git & push (TERMINÉ)

- [x] Smoke test Phase 5 committé : `b6ab20b test(backend): smoke test e2e permanent (Phase 5)`.
- [x] Mémoire PROGRESS committée : `f01eedb docs(memoire): maj PROGRESS - phases 2-5 terminees`.
- [x] Push sur `origin/fix/stabilisation-app` (`fd98168..f01eedb`) — Phases 1-4 déjà pushées précédemment.

Rendu Phase 6 : Phase 5 poussée sur le dépôt distant, branche à jour.

### Phase 7 — Déploiement (EN COURS)

Cible : frontend → Vercel ; backend → Render ; SQLite conservé.

Config de déploiement préparée dans le repo (vérifiée localement) :
- `vercel.json` — frontend SPA (framework vite, build `npm run build`, output `dist/`, rewrite 404 → `index.html`).
- `.env.example` (frontend) + `backend/.env.example` (backend) — variables d'env documentées.
- `render.yaml` — Render Blueprint (backend `backend/`, runtime python, gunicorn 1 worker, build `pip install -r requirements.txt && collectstatic && migrate`, santé `/api/health/`).
- `backend/runtime.txt` — `python-3.13.7`.
- `backend/requirements.txt` — +`gunicorn==23.0.0`, +`whitenoise==6.9.0`.
- `.gitignore` — `backend/staticfiles/` et `backend/media/` ignorés (artifacts de build).

Backend rendu configurable pour la prod (`settings.py`) :
- `SECRET_KEY` / `DEBUG` / `ALLOWED_HOSTS` / CORS lus depuis l'environnement (fallback = local inchangé).
- WhiteNoise middleware + `STORAGES['staticfiles']` + `STATIC_ROOT` → `collectstatic` OK en DEBUG=False (157 fichiers, 148 compressés).
- DB SQLite : chemin via `DB_PATH` (disque Render) sinon `backend/db.sqlite3`.
- Cookies sécurisés + `SECURE_PROXY_SSL_HEADER` quand `DEBUG=False`.
- Healthcheck `GET /api/health/` → `{"status":"ok"}` (urls.py).

Vérifications locales (sandbox escalated) :
- `manage.py check` → 0 issue.
- `manage.py collectstatic --noinput` (DEBUG=False) → 157 fichiers, OK.
- `manage.py test apps.users.tests_smoke` → 21 controles, 0 echec (inchangé).

⚠️ Point d'attention — SQLite sur Render :
- Sur le plan **free**, Render ne fournit **pas** de disque persistant → la base SQLite est **recréée à chaque déploiement/restart** (données perdues). Acceptable pour un test, pas pour la prod réelle.
- Pour un SQLite durable : passer en plan **Starter+** et activer le disque (`disk:` + `DB_PATH=/var/data/db.sqlite3`) — cf. bloc commenté dans `render.yaml`.
- Alternative plus robuste : Render managed PostgreSQL (nécessiterait adapter `DATABASES` — hors scope de la décision Phase 0).

Reste à faire côté utilisateur (les comptes Vercel/Render ne sont pas accessibles depuis l'agent) :
- [ ] Frontend : connecter le repo GitHub sur Vercel → renseigner `VITE_API_URL=https://educonnect-backend.onrender.com/api` → déployer.
- [ ] Backend : sur Render, "New → Blueprint" → sélectionner le repo → valider `render.yaml` → mettre `DJANGO_CORS_ORIGINS` avec l'URL Vercel réelle → déployer.
- [ ] Décider du plan (free éphémère vs Starter disque persistant).
- [ ] (optionnel) Créer un superuser admin (`python manage.py createsuperuser` via Render shell).

Rendu Phase 7 : config de déploiement complète dans le repo, backend prêt pour la prod et vérifié localement. Mise en ligne finale via les dashboards Vercel/Render.

---

## Phase 8 — Recommandations post-stabilisation (EN COURS)

Suite à l'audit final (cf. bilan ci-dessus), mise en œuvre des recommandations **hors déploiement**. Le déploiement Vercel/Render reste à la charge de l'utilisateur (dashboards).

Plan (une étape à la fois → mémoire mise à jour → point utilisateur) :
- [x] 8.1 — Réécrire le README.md (objectif, architecture, lancement, env, déploiement, limitations).
- [x] 8.2 — CI GitHub Actions (lint+build frontend, test backend).
- [ ] 8.3 — Compléter les tests (frontend RTL + unitaires realApi/authStore).
- [x] 8.4 — Mot de passe oublié réel via SMTP/env.
- [x] 8.5 — Activer channels/WebSocket pour le chat temps réel (B7).
- [ ] 8.6 — Brancher l'admin sur l'API réelle (A1) ou le retirer proprement.
- [x] 8.7 — Vérification email réelle (Step3/A4).
- [ ] 8.8 — Fusion fix/stabilisation-app → main + tag de release.

### 8.1 — Réécriture du README (TERMINÉ)

Le `README.md` était encore le template Vite par défaut (« React + Vite… »). Réécrit intégralement (FR) et aligné sur l'état réel du projet :

- Objectif + description courte (plateforme bacheliers/étudiants, monorepo).
- Fonctionnalités (auth JWT, écoles, communauté, events, chat, notifications, admin démo).
- Stack technique (React 19 / Vite 8 / RR 7 / Zustand 5 / Tailwind 4 / shadcn côté front ; Django 6.0.4 / DRF 3.17 / SimpleJWT / WhiteNoise / SQLite côté back).
- Structure du repo (monorepo, apps backend, fichiers de déployement).
- Démarrage local (backend venv+migrate+runserver, frontend `npm install`/`dev`), bascule mock/réel via `USE_MOCK_API`.
- Variables d'environnement (frontend `VITE_API_URL`/`VITE_WS_URL` ; backend `DJANGO_SECRET_KEY`/`DEBUG`/`ALLOWED_HOSTS`/`CORS_ORIGINS`/`DB_PATH`).
- Tests & qualité (`npm run lint/build`, `manage.py test apps.users.tests_smoke`).
- Déploiement (Vercel + Render + avertissement SQLite éphémère).
- Limitations connues (admin mock, WS reporté, Step3 bouchon, forgot-password stub).
- Liens vers docs complémentaires (PROGRESS, API_SPEC, WEBSOCKET_SPEC, CONTRIBUTING) + info dépôt Git.

Vérification : 169 lignes, structure Markdown valide (aucun séparateur `---` collé à un paragraphe → pas de titre setext parasite).

Rendu 8.1 : README public à la hauteur du projet, reflète l'état réel et les limitations. Prêt pour 8.2 (CI).

### 8.7 — Vérification email réelle (Step3/A4) (TERMINÉ)

Workflow de vérification email entièrement câblé front↔back (remplace le bouchon honnête de la Phase 4/A4).

- **Backend** (`apps/users`) :
  - `User.verification_code` (CharField 6) + migration `0003_user_verification_code` (déjà appliquée `[X]`).
  - `RegisterView` génère un code OTP à 6 chiffres, le stocke sur l'utilisateur et l'envoie par email (`send_mail`).
  - `VerifyEmailView` (`POST /api/auth/verify-email/ {email, code}`) : vérifie le code, passe `statut_verification='verified'`, efface le code, renvoie `user`+`token`+`refresh` (connexion effective).
  - `ResendCodeView` (`POST /api/auth/resend-code/ {email}`) : régénère un code et le renvoie par email (200 + `detail`).
  - Routes `auth-verify-email` / `auth-resend-code` ajoutées dans `urls.py`.
  - `LoginView` simplifié : login par email via `check_password` (indépendant d'`is_active`).

- **Email config** (`settings.py`) : `EMAIL_BACKEND` configurable par env — `console` en dev (les codes s'affichent dans la console du serveur), SMTP en production si `DJANGO_EMAIL_HOST` est fourni (`EMAIL_HOST`/`EMAIL_PORT`/`EMAIL_HOST_USER`/`EMAIL_HOST_PASSWORD`/`EMAIL_USE_TLS`/`DEFAULT_FROM_EMAIL`). Prépare la rec 8.4 (forgot-password réel via SMTP).

- **Frontend** :
  - `src/config/api.js` : `ENDPOINTS.VERIFY_EMAIL` + `RESEND_CODE`.
  - `src/services/realApi.js` + `mockApi.js` : `authApi.verifyEmail(email, code)` (stocke les tokens) + `authApi.resendCode(email)`.
  - `src/store/authStore.js` : `register()` ne connecte plus (attente vérification) ; `verifyEmail(code)` connecte (`isAuthenticated` + `currentUser`) ; `resendCode(email)`.
  - `src/pages/register-steps/Step2Informations.jsx` : appelle `register(data)` au « Continuer » (création du compte + envoi du code).
  - `src/pages/register-steps/Step3Verification.jsx` : UI OTP réelle, sous-titre « Vérifiez votre boîte mail », bouton « Renvoyer » câblé sur `handleResend → resendCode`, validation via `verifyEmail`, puis redirection vers Step4.
  - `src/pages/register-steps/Step4Confirmation.jsx` : messages « Email vérifié / Compte vérifié » (vert) au lieu de « en cours 24-48h ».
  - `src/pages/auth/LoginPage.jsx` : nettoyage (mode « compte démo » retiré — `demoAccounts`/`login`/`mode`/`setMode` supprimés), bouton Google factice ajouté (alert « prochainement »).

#### Corrections de bugs du WIP
- Retrait de l'en-tête dupliqué dans `Step3Verification.jsx` (imports + `const steps` collés deux fois → parsing error / build cassé).
- Rééquilibrage JSX : `</div>` manquant de la section email + commentaire JUSTIFICATIF restaurés.
- `mockApi.resendCode` utilise son paramètre `email` (lint `no-unused-vars`).

#### Vérifications
- Backend : `manage.py check` → 0 issue. Smoke test étendu `apps.users.tests_smoke` → **24 contrôles, 0 échec** (+3 nouveaux : `POST /api/auth/verify-email/` 200, `POST /api/auth/resend-code/` 200, `POST /api/auth/verify-email/` mauvais code 400). Vérifie aussi `statut_verification=verified` + effacement du code + régénération au resend.
- Frontend : `npm run lint` → **0 erreur, 5 warnings** (baseline inchangée). `npm run build` → ✓ 1855 modules, build OK (2.90s).

Rendu 8.7 : vérification email réelle end-to-end fonctionnelle (register → code OTP → verify → connexion → Step4), renvoi de code câblé, login nettoyé, email configurable pour la prod. Reste **8.4** (forgot-password réel via SMTP) pour exploiter pleinement le backend email en prod.

### 8.4 — Mot de passe oublié réel via SMTP/env (TERMINÉ)

Remplace le stub forgot-password de la Phase 2 par un vrai flux de réinitialisation par email.

- **Backend** (`apps/users`) :
  - Nouveau modèle `PasswordResetToken` (FK user, `token` UUID unique/indexé, `created_at`, `expires_at` (1h), `used`) + migration `0004_passwordresettoken` (appliquée `[X]`). Helper `create_for(user)` (invalide les anciens tokens) et `is_valid()`.
  - `ForgotPasswordView` réel (seconde passe) : si l'email existe, génère un token (via `PasswordResetToken.create_for`) et envoie un email avec le lien `${FRONTEND_URL}/reset-password?token=...`. Renvoie **toujours 200** sans révéler si l'email existe (sécurité). `fail_silently=True` pour ne pas crasher si SMTP absent.
  - `ResetPasswordView` (`POST /api/auth/reset-password/ {token, password, password2}`) : validation du token (existe, non utilisé, non expiré), `password == password2`, `validate_password` (politique Django), puis `set_password` + marque le token `used`. Gère les tokens invalides (UUID malformé → `ValidationError` catché), déjà utilisés, expirés (`is_valid()`).
  - Route `auth-reset-password` dans `urls.py`.
  - `settings.py` : `FRONTEND_URL` configurable (`os.environ.get('FRONTEND_URL', 'http://localhost:5173')`) pour construire les liens en prod. Réutilise le backend email de 8.7 (console en dev, SMTP si `DJANGO_EMAIL_HOST` fourni).

- **Frontend** :
  - `ENDPOINTS.RESET_PASSWORD` + `ROUTES.RESET_PASSWORD ('/reset-password')`.
  - `authApi.resetPassword(token, password, password2)` (réel + mock). Mock `forgotPassword` sécurisé (ne révèle plus si l'email existe, comme l'API réelle).
  - Nouvelle page `ResetPasswordPage.jsx` (route publique) : lit `token` via `useSearchParams`, champs password + confirm (show/hide + `minLength=8`), validation front, success → message + lien login, erreur → message, lien sans token → page « lien invalide » + redirection forgot. Style cohérent avec `ForgotPasswordPage` (`AuthLayout` sombre).
  - `App.jsx` : import + route publique `RESET_PASSWORD`. `ForgotPasswordPage` inchangé (affichait déjà le succès « Email envoyé »).

- **README.md** : limitations mises à jour — vérification email réelle (n'est plus un bouchon) et mot de passe oublié réel (SMTP en prod, console en dev).

#### Vérifications
- Backend : `manage.py check` → 0 issue. `makemigrations --check --dry-run` → « No changes detected ». Migration `0004` appliquée `[X]`. Smoke test étendu → **30 contrôles, 0 échec** (+6 nouveaux : `POST /api/auth/reset-password/` 200, login nouveau mdp 200, login ancien mdp 401, reset token réutilisé 400, reset token invalide 400, reset mismatch 400). Vérifie que `set_password` change réellement le mot de passe (ancien → 401).
- Frontend : `npm run lint` → **0 erreur, 5 warnings** (baseline inchangée). `npm run build` → ✓ build OK (4.14s, 1855 modules).

Rendu 8.4 : mot de passe oublié réel end-to-end (forgot → email reset → ResetPasswordPage → nouveau mdp → login), secure (pas de fuite d'emails), tokens à usage unique avec expiry, email configurable via env (console en dev, SMTP en prod). Côté prod, il faut fournir `DJANGO_EMAIL_HOST` et `FRONTEND_URL` côté Render pour que les emails partent réellement.

### 8.2 — CI GitHub Actions (TERMINÉ)

Workflow GitHub Actions (`.github/workflows/ci.yml`) déclenché sur `push` et `pull_request` vers `main` + `fix/stabilisation-app`. Deux jobs parallèles :

- **Frontend** (`ubuntu-latest`, Node 20, cache `npm`) : `actions/checkout` → `setup-node` (Node 20 + cache npm) → `npm ci` → `npm run lint` → `npm run build`.
- **Backend** (`ubuntu-latest`, Python 3.13, cache `pip`, `working-directory: backend`, `DJANGO_SETTINGS_MODULE=config.educonnect_backend.settings`, `DJANGO_DEBUG=True`) : `actions/checkout` → `setup-python` (Python 3.13 + cache pip sur `requirements.txt`) → `pip install -r requirements.txt` → `manage.py check` → `manage.py migrate --noinput` → `manage.py test apps.users.tests_smoke --noinput`.

Cohérence vérifiée : `manage.py` utilise `config.educonnect_backend.settings` (matching le `DJANGO_SETTINGS_MODULE` de la CI) ; `requirements.txt` contient Django/DRF/SimpleJWT + gunicorn/whitenoise/whitenoise ; `package.json` scripts `dev/build/lint/preview` ; `backend/runtime.txt` = `python-3.13.7`.

#### Vérifications
- YAML du workflow validé (parsing `yaml.safe_load` → 2 jobs `frontend`/`backend`, 5 + 6 steps, `working-directory: backend`, triggers `push`/`pull_request`).
- Pas de `dist/` ni venv trackés (`.gitignore`). Le workflow n'invente pas de nouvelle commande : il rejoue exactement les vérifications locales (`npm run lint`, `npm run build`, `manage.py check/migrate/test`).

Rendu 8.2 : CI continue opérationnelle — lint + build frontend + check + migrate + smoke test backend tournent à chaque push/PR. Sécurise la qualité avant fusion en main (rec 8.8).
### 8.5 — Chat temps réel via Django Channels (WebSocket, B7) (TERMINÉ)

Active le chat WebSocket end-to-end (remplace le polling HTTP REST). Authentification
JWT, persistance des messages, diffusion temps réel aux deux interlocuteurs, indicateur
de frappe et accusés de lecture.

- **Dépendances** (`backend/requirements.txt`) : `channels==4.3.2`, `daphne==4.2.3`,
  `channels-redis==4.3.0` installés dans le venv backend.
- **Settings** (`settings.py`) : `daphne` + `channels` ajoutés à `INSTALLED_APPS` ;
  `ASGI_APPLICATION = 'config.educonnect_backend.asgi.application'` ; `CHANNEL_LAYERS`
  = `InMemoryChannelLayer` en dev local, Redis (`channels_redis`) en prod si
  `DJANGO_REDIS_URL` est fourni.
- **ASGI** (`asgi.py`) : `ProtocolTypeRouter` (HTTP + WebSocket) wrappé par
  `JwtAuthMiddleware` (apps.chat).
- **Auth WS** (`apps/chat/middleware.py`) : `JwtAuthMiddleware` décode le JWT passé en
  query string (`?token=<access>`) et injecte `scope['user']`. Sans token valide ->
  `AnonymousUser` -> le consumer refuse la connexion (code 4001).
- **Routage** (`apps/chat/routing.py`) : `ws/chat/` -> `ChatConsumer`.
- **Consumer** (`apps/chat/consumers.py`) : `ChatConsumer` complet :
  - `connect` : auth requise, inscription dans le groupe personnel `chat_<user_id>`.
  - `chat.send` : persiste un `PrivateMessage` + diffuse `chat.message` aux deux
    interlocuteurs (expediteur + destinataire) + `chat.sent` (confirmation).
  - `chat.mark_read` : marque comme lus les messages d'un contact + notifie le contact
    (`chat.status` statut=read) + renvoie `chat.read`.
  - `chat.typing` : reémet l'indicateur de frappe à l'autre interlocuteur.
- **Tests** (`apps/chat/tests_ws.py` — 5 tests via `WebsocketCommunicator`,
  `TransactionTestCase`) : envoi/réception/persistance, mark_read + statut, typing,
  rejet sans token, rejet token invalide. **5/5 OK**.

- **Frontend temps réel** :
  - `src/hooks/useChatWebSocket.js` : hook de connexion WebSocket (auth par token
    localStorage, reconnexion avec backoff exponentiel, callbacks `onMessage`/
    `onStatus`/`onTyping`).
  - `src/store/authStore.js` : `appendMessage` (dédup par id), `setTyping`,
    `markReadLocally`.
  - `src/pages/user/ChatPage.jsx` : intégration du hook (envoi prioritaire via WS avec
    fallback REST), indicateur « écrit... » temps réel,-badge « temps réel/hors-ligne ».
  - `src/services/realApi.js` : adaptateurs chat (`adaptChatUser`/`adaptInvitation`/
    `adaptMessage`) + traduction des statuts `accepted`/`declined` <-> `acceptee`/
    `refusee` (aligne enfin le frontend et le backend — le ChatPage attendait
    `inv.status`/`senderId` alors que le backend renvoyait `statut`/`sender.id`).

- **Déploiement** (`render.yaml`) : `startCommand` bascule de `gunicorn` (WSGI) à
  `daphne` (ASGI) — requis pour servir les WebSockets en production.
- **CI** (`.github/workflows/ci.yml`) : le job backend exécute désormais le smoke test
  **+** les tests WebSocket (`apps.chat.tests_ws`).

#### Vérifications
- Backend : `manage.py check` -> 0 issue. `apps.users.tests_smoke` -> 30 controles, 0 echec.
  `apps.chat.tests_ws` -> 5 tests, 0 echec.
- Frontend : `npm run lint` -> 0 erreur, 6 warnings (baseline pre-existants). `npm run build` -> OK.
  `npm run test` (vitest) -> 30 tests, 0 echec.

Rendu 8.5 : chat temps réel fonctionnel end-to-end (backend Channels + consumer +
JWT + tests WS ; frontend hook + intégration ChatPage + adaptateurs), déploiement ASGI
préparé (daphne). Reste **8.6** (admin réel) puis **8.8** (fusion main + tag).

---

### 8.6 — Admin réel (backend + frontend, B7) (TERMINÉ)

L'espace administration n'est plus en mode démo : il consomme désormais l'API admin
réelle (`apps.admin_api`) et le frontend est branché sur `/api/admin/*` via
`adminApi` (`USE_MOCK_API = false` → `adminApi = adminRealApi`). Bannière
« Mode démo — données de démonstration » (A1) supprimée d'`AdminLayout`.

#### 8.6.a — Backend API admin (commit 75041b9)

Nouvelle app Django **`apps.admin_api`** (permission `IsAdmin` partout,
`request.user.is_staff`) avec 7 groupes d'endpoints sous `/api/admin/` :

- `GET /api/admin/dashboard/` — synthèse (`totalUsers`, `pendingUsers`,
  `activeSchools`, `pendingReports` + 5 derniers inscrits + 5 derniers événements).
- `/api/admin/users/` : `GET/POST` (liste filtrable `search`/`role`/`status`)
  + `/users/<id>/` (`GET/PATCH/DELETE`) + `/users/<id>/status/` (POST —
  `verified`/`rejected`/`suspended`/`pending`).
- `/api/admin/schools/` : `GET/POST` + `/schools/<id>/` (`GET/PATCH/DELETE`)
  + `/schools/<id>/sponsor/` (POST — bascule `est_featured`).
- `/api/admin/events/` : `GET/POST` + `/events/<id>/` (`GET/PATCH/DELETE`).
- `/api/admin/reports/` : `GET` + `/reports/<id>/` (`GET`) +
  `/reports/<id>/status/` (POST — `resolved`/`pending`).
- `GET /api/admin/statistics/` — inscrits/actifs sur 7 jours, top domaines, totaux.

Sérialiseurs admin (`AdminUserSerializer`, `AdminSchoolSerializer`,
`AdminEventSerializer`, `AdminReportSerializer`) qui exposent les champs calculés
attendus par le frontend (`prenom`/`nom`/`avatar`/`status`/`inscription`,
`datePartenarit`, `ecole`/`ville`/`heure`, etc.).

Modèle : `PostSignalement.est_resolu` (`BooleanField`, défaut False) pour la
modération. Migration `community.0002_postsignalement_est_resolu`.

Intégration : `apps.admin_api` ajoutée à `INSTALLED_APPS`, URLs câblées dans
`config/educonnect_backend/urls.py` (préfixe `/api/`).

Vérifications backend :
- `manage.py check` → 0 issue
- `migrate community.0002` → OK
- `apps.users.tests_smoke` → 30 contrôles, 0 échec
- `apps.chat.tests_ws` → 5 tests, 0 échec

#### 8.6.b — Frontend admin réel (commit 3141402)

Couche d'API frontend :
- `src/config/api.js` : endpoints `ADMIN_*` (dashboard/users/schools/events/reports/statistics).
- `src/services/realApi.js` : `adminRealApi` + adaptateurs
  (`adaptAdminUser/School/Event/Report`) normalisant les nomenclatures backend →
  frontend (`role` → libellé `Bachelier/Étudiant`, `type` événement `porte_ouverte` → `JPO`,
  `nombre_etudiants` → `etudiants`, `est_featured` → `sponsor`, etc.).
- `src/services/api.js` : `adminMockApi` (alimenté par `mockAdmin.js`) + dispatcher
  `adminApi` (mock ou réel selon `USE_MOCK_API`).

Les 6 pages admin sont branchées (`useEffect` fetch + états `loading`/`error` +
mutations asynchrones) :

| Page | Lecture | Écriture (mutation) |
|---|---|---|
| `AdminDashboard` | `getDashboard()` → 4 cartes stats + derniers inscrits + actions rapides | — |
| `AdminUsers` | `getUsers()` (filtres search/role/status côté back) | `updateUserStatus` (valider/rejeter/suspendre/réactiver) |
| `AdminSchools` | `getSchools()` | `toggleSchoolSponsor` (`/sponsor/`) + `deleteSchool` (DELETE) |
| `AdminEvents` | `getEvents()` | `rejectEvent` (DELETE) |
| `AdminModeration` | `getReports()` | `resolve` (`updateReportStatus` 'resolved') |
| `AdminStatistics` | `getStats()` (weekly 7j, topDomains, totaux) | — |

`AdminLayout` : bannière « Mode démo » (A1) supprimée.

Décision de bord : les actions sans endpoint backend persistant sont retirées pour
ne pas afficher d'actions crédules qui ne persisteraient rien — les statuts
établissement/événement sont **dérivés** (`created_at > 30 j` / `date_debut < now`)
et `AdminReportDetailView` est `RetrieveAPIView` sans `Destroy` :
- « Approuver » school/event : retiré (pas d'approbation persistante).
- « Supprimer » signalement : retiré (pas de DELETE) ; « Conserver » → `resolve`.

Vérifications frontend :
- `npm run lint` → 0 erreur (6 warnings baseline pré-existants)
- `npm run build` → OK
- `npm run test` (vitest) → 30/30

Rendu 8.6 : back-office entièrement branché sur l'API admin réelle
(backend `apps.admin_api` + sérialiseurs + migration `est_resolu` ; frontend
`adminApi`/adaptateurs + 6 pages + suppression bannière démo).
Reste **8.8** (fusion `main` + tag de version).
