# EduConnect 🎓

> Plateforme d'accompagnement des **bacheliers et étudiants** : orientation, établissements, communauté, événements et mise en relation.

EduConnect est un **monorepo** : un frontend React/Vite (SPA) et un backend Django REST Framework (API JWT + SQLite).

---

## ✨ Fonctionnalités

- **Authentification** JWT (inscription multi-étapes, login, logout avec blacklist du refresh, /auth/me).
- **Annuaire d'établissements** (pages publiques `school-pub` + détail).
- **Communauté** posts (fil bacheliers / étudiants).
- **Événements** : inscription/désinscription (`/participate/`) + commentaires.
- **Chat** par invitations + conversations/messages (HTTP REST, le temps réel WebSocket est [reporté](#limitations-connues)).
- **Notifications** utilisateur + cloche de notifications.
- **Espace admin** (tableaux de bord, utilisateurs, écoles, événements, modération, statistiques) branché sur l'API admin réelle `/api/admin/*` (permission `IsAdmin`).

---

## 🧱 Stack technique

| Couche | Techno |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Zustand 5, Tailwind CSS 4, shadcn/Radix, Lucide, Axios |
| Backend | Django 6.0.4, Django REST Framework 3.17, djangorestframework-simplejwt, django-cors-headers, WhiteNoise |
| Base de données | SQLite (par défaut) |
| Auth | JWT (access + refresh, blacklist au logout) |
| Build/Prod | Gunicorn (backend), Vite (frontend), déployable sur Render + Vercel |

---

## 📁 Structure du repo

```
edu_connect/
├── src/                       # Frontend React (Vite SPA)
│   ├── config/api.js          # Bascule mock/réel + URLs (VITE_API_URL / VITE_WS_URL)
│   ├── services/              # api.js (point d'entrée), realApi.js, mockApi.js
│   ├── store/                 # Zustand (authStore, ...)
│   ├── pages/                 # 21 composants / 24 routes
│   ├── layouts/, components/, hooks/, constants/, data/, utils/
├── backend/                   # Django REST Framework
│   ├── apps/                  # users, community, chat, events, school_pub, notifications
│   ├── config/educonnect_backend/   # settings.py, urls.py, asgi.py, wsgi.py
│   ├── db.sqlite3             # base de dev (non commitée par défaut)
│   ├── requirements.txt
│   └── runtime.txt            # python-3.13.7
├── docs/PROGRESS.md           # Journal de bord du chantier de stabilisation
├── API_SPEC.md                # Spécification API REST
├── WEBSOCKET_SPEC.md          # Spéc chat temps réel (futur)
├── CONTRIBUTING.md            # Guide contribution frontend
├── render.yaml                # Blueprint Render (backend)
└── vercel.json                # Config Vercel (frontend SPA)
```

---

## 🚀 Démarrage local

### Prérequis
- **Node.js** ≥ 20 (testé sur v24) et **npm**
- **Python** 3.13 (testé sur 3.13.7)

### 1. Backend (Django)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows ; `source .venv/bin/activate` sous Linux/macOS
pip install -r requirements.txt

# Base de données + migrations
python manage.py migrate
# (optionnel) données seed / superuser :
python manage.py createsuperuser

python manage.py runserver     # http://localhost:8000
```

Vérifications utiles :

```bash
python manage.py check             # 0 issue attendue
python manage.py test apps.users.tests_smoke   # smoke test e2e (30 contrôles)
```

### 2. Frontend (Vite)

```bash
# depuis la racine du repo
npm install
npm run dev        # http://localhost:5173
```

Le frontend est **en mode réel** par défaut (`USE_MOCK_API = false` dans `src/config/api.js`) et appelle `http://localhost:8000/api`. Pour basculer en mode mock (données localStorage), passer `USE_MOCK_API = true`.

---

## ⚙️ Variables d'environnement

Copier les `.env.example` en `.env` / `.env.local` puis ajuster. **Sans variable**, le comportement local par défaut est conservé (dev).

### Frontend (`.env.local`) — voir `.env.example`

| Variable | Exemple | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8000/api` | URL de base de l'API Django (sans slash final) |
| `VITE_WS_URL` | `ws://localhost:8000/ws` | URL WebSocket (réservé — chat en HTTP REST pour l'instant) |

### Backend (`backend/.env` ou dashboard Render) — voir `backend/.env.example`

| Variable | Exemple | Description |
|---|---|---|
| `DJANGO_SECRET_KEY` | (clé longue aléatoire) | Clé secrète Django. Render peut la générer (`generateValue`). |
| `DJANGO_DEBUG` | `False` | `False` en production, `True` (défaut) en local |
| `DJANGO_ALLOWED_HOSTS` | `educonnect-backend.onrender.com` | Hôtes autorisés (séparés par virgule) |
| `DJANGO_CORS_ORIGINS` | `https://educonnect.vercel.app` | Origines frontend autorisées (séparées par virgule) |
| `DB_PATH` | `/var/data/db.sqlite3` | À définir **uniquement** si disque persistant Render monté (plan Starter+) |
| `FRONTEND_URL` | `https://educonnect.vercel.app` | URL du frontend (pour les liens de reset-password dans les emails, défaut `http://localhost:5173`) |
| `DJANGO_EMAIL_HOST` | `smtp.gmail.com` | Si défini, bascule le backend email en SMTP (sinon `console` : les emails s'affichent dans la console du serveur) |
| `DJANGO_EMAIL_PORT` | `587` | Port SMTP (défaut `587`) |
| `DJANGO_EMAIL_HOST_USER` | `user@gmail.com` | Identifiant SMTP |
| `DJANGO_EMAIL_HOST_PASSWORD` | `motdepasse_app` | Mot de passe SMTP (utiliser un mot de passe d'application) |
| `DJANGO_DEFAULT_FROM_EMAIL` | `noreply@educonnect.bf` | Expéditeur des emails (défaut `noreply@educonnect.bf`) |

---

## 🧪 Tests & qualité

```bash
# Frontend
npm run lint      # ESLint — 0 erreur attendue
npm run build     # build Vite (1855 modules)

# Backend
python manage.py test apps.users.tests_smoke   # smoke test e2e (30 contrôles, 0 échec)
```

Une **CI GitHub Actions** (`.github/workflows/ci.yml`) tourne automatiquement ces contrôles sur tout push/PR vers `main` et `fix/stabilisation-app` : job frontend (`npm ci` + `lint` + `build`) et job backend (`pip install` + `check` + `migrate` + `test`).

---

## 📦 Déploiement

Configuration déjà présente dans le repo :
- **Frontend → Vercel** (`vercel.json` : framework vite, build `npm run build`, output `dist/`, rewrite 404 → `index.html`). Renseigner `VITE_API_URL` dans le dashboard Vercel.
- **Backend → Render** (`render.yaml` : runtime python, gunicorn 1 worker, build `pip install -r requirements.txt && collectstatic && migrate`, santé `/api/health/`). Renseigner `DJANGO_CORS_ORIGINS` avec l'URL Vercel réelle.

> ⚠️ **SQLite sur Render** : le plan **free** n'a **pas** de disque persistant → la base est recréée à chaque déploiement/restart (données perdues). Pour un SQLite durable : plan **Starter+** + disque (`disk:` + `DB_PATH=/var/data/db.sqlite3`), voir le bloc commenté dans `render.yaml`.

Voir le détail courant dans `docs/PROGRESS.md` (Phase 7).

---

## ⚠️ Limitations connues

- **Chat temps réel** : activé via `Django Channels` (WebSocket `ws/chat/`, auth JWT), avec fallback HTTP REST côté frontend. `WEBSOCKET_SPEC.md` documente le protocole.
- **Espace admin** : branché sur l'API admin réelle ; les statuts établissement/événement sont **dérivés** (`created_at`/`date_debut`) — il n'y a pas d'approbation persistante d'établissement/événement, et les signalements ne disposent que de résolution (pas de suppression côté API).
- **Vérification email (Step3 inscription)** : réelle (code OTP à 6 chiffres envoyé par email à l'inscription, vérifié via `/auth/verify-email/`). En dev, les codes s'affichent dans la console du serveur (backend email `console`) ; en prod, il faut configurer le backend SMTP (cf. variables ci-dessous).
- **Mot de passe oublié** : réel — `/auth/forgot-password/` génère un token à usage unique (1h) et envoie un email avec le lien `/reset-password?token=...` ; `/auth/reset-password/` valide le token et change le mot de passe. En prod, nécessite `DJANGO_EMAIL_HOST` et `FRONTEND_URL` configurés ; en dev, le lien s'affiche dans la console du serveur.

---

## 📚 Documentation complémentaire

- [`docs/PROGRESS.md`](docs/PROGRESS.md) — Journal de bord du chantier de stabilisation (phases 0→7, anomalies B1-B10/F1-F6/A1-A4, smoke tests).
- [`API_SPEC.md`](API_SPEC.md) — Spécification API REST.
- [`WEBSOCKET_SPEC.md`](WEBSOCKET_SPEC.md) — Spécification chat temps réel (futur).
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — Guide contribution frontend.

---

## 🗂️ Git

Dépôt : https://github.com/ornellakoutiebou18/educ-connect.git
Branches : `main` (stable), `fix/stabilisation-app` (chantier de stabilisation), `develop`, `backend-feature`.
