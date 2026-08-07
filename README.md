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
- **Espace admin** (tableaux de bord, utilisateurs, écoles, événements, modération, statistiques) — actuellement en **mode démo** (bannière affichée).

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
python manage.py test apps.users.tests_smoke   # smoke test e2e (21 contrôles)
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

---

## 🧪 Tests & qualité

```bash
# Frontend
npm run lint      # ESLint — 0 erreur attendue
npm run build     # build Vite (1855 modules)

# Backend
python manage.py test apps.users.tests_smoke   # smoke test e2e (21 contrôles, 0 échec)
```

---

## 📦 Déploiement

Configuration déjà présente dans le repo :
- **Frontend → Vercel** (`vercel.json` : framework vite, build `npm run build`, output `dist/`, rewrite 404 → `index.html`). Renseigner `VITE_API_URL` dans le dashboard Vercel.
- **Backend → Render** (`render.yaml` : runtime python, gunicorn 1 worker, build `pip install -r requirements.txt && collectstatic && migrate`, santé `/api/health/`). Renseigner `DJANGO_CORS_ORIGINS` avec l'URL Vercel réelle.

> ⚠️ **SQLite sur Render** : le plan **free** n'a **pas** de disque persistant → la base est recréée à chaque déploiement/restart (données perdues). Pour un SQLite durable : plan **Starter+** + disque (`disk:` + `DB_PATH=/var/data/db.sqlite3`), voir le bloc commenté dans `render.yaml`.

Voir le détail courant dans `docs/PROGRESS.md` (Phase 7).

---

## ⚠️ Limitations connues

- **Espace admin** : 100% données mockées (bannière « Mode démo » affichée).
- **Chat temps réel** : WebSocket (`Django Channels`) **non activé** — le chat fonctionne en HTTP REST (polling). `WEBSOCKET_SPEC.md` décrit la cible future.
- **Vérification email (Step3 inscription)** : bouchon honnête (la vérification réelle n'est pas encore branchée backend).
- **Mot de passe oublié** : endpoint stub (renvoie 200 sans fuite d'email) — l'envoi réel par SMTP n'est pas encore configuré.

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
