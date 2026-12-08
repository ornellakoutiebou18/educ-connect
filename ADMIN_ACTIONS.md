# EduConnect — Actions administrateur / Administrator actions

> Document de préparation pour l’administratrice du dépôt et de la production.
> Ce document ne contient aucun secret réel et ne modifie aucune valeur de production.

## 1. Important avant toute action / Important before any action

### Français

La production officielle est `https://educ-connect.vercel.app/`. Les copies Render/Vercel personnelles utilisées pendant l’audit ne représentent pas la production officielle.

Ne copiez jamais une clé secrète, un mot de passe ou une URL contenant un secret dans GitHub, dans ce fichier ou dans le chat.

### English

The official production frontend is `https://educ-connect.vercel.app/`. The personal Render/Vercel copies used during the audit are not the official production environment.

Never commit or paste a secret key, password, or secret-bearing URL into GitHub, this file, or chat.

## 2. Order of operations / Ordre des opérations

Perform these actions in order:

1. Identify the real production Render service and its public backend URL.
2. Provision or confirm PostgreSQL.
3. Provision or confirm Redis.
4. Configure the Render environment variables below.
5. Deploy the backend and inspect the deploy logs.
6. Check the backend health endpoint and database migrations.
7. Configure the Vercel production environment variables.
8. Redeploy the Vercel production project.
9. Test login, school listing, events, notifications and chat from the official frontend.

## 3. Render / Backend

### 3.1 Identify the real service / Identifier le vrai service

In the Render dashboard, open the service that actually serves the official production API. Record its public URL without inventing or changing it:

```text
REAL_RENDER_BACKEND_URL=https://<the-real-render-host>
```

Check:

```text
GET https://<the-real-render-host>/api/health/
```

Expected response:

```json
{"status":"ok"}
```

If the endpoint fails, stop and send the deploy/runtime logs before changing application settings.

### 3.2 Database / Base de données

Provision or confirm a persistent PostgreSQL database in the same suitable region as the backend. Add the provider’s connection string in Render as:

```text
DATABASE_URL=<set directly in Render; do not commit or send it>
```

Check:

- The database is persistent and has backups enabled.
- The Render deploy logs show migrations completing successfully.
- Restarting the backend does not remove users or application data.

### 3.3 Redis / Temps réel

Provision or confirm a managed Redis instance reachable by the backend. Add:

```text
DJANGO_REDIS_URL=<set directly in Render; do not commit or send it>
```

Check:

- Redis is reachable from the Render service.
- The backend starts without a Redis connection error.
- Two authenticated chat sessions can exchange a message in real time.

### 3.4 Required Render variables / Variables Render obligatoires

Configure these in the Render dashboard, not in Git:

```text
DJANGO_SECRET_KEY=<generate a new long random value in Render>
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=<the-real-render-host>
DJANGO_CORS_ORIGINS=https://educ-connect.vercel.app
FRONTEND_URL=https://educ-connect.vercel.app
DATABASE_URL=<managed PostgreSQL connection string>
DJANGO_REDIS_URL=<managed Redis connection string>
```

Check each value:

- `DJANGO_DEBUG` must be exactly `False`.
- `DJANGO_ALLOWED_HOSTS` must contain the real backend hostname.
- `DJANGO_CORS_ORIGINS` must contain exactly `https://educ-connect.vercel.app`.
- `FRONTEND_URL` must contain exactly `https://educ-connect.vercel.app`.
- No value should contain `REPLACE-ME` or a personal test hostname.

### 3.5 Email / Email de production

If email verification and password reset are required in production, configure the SMTP provider in Render:

```text
DJANGO_EMAIL_HOST=<SMTP host>
DJANGO_EMAIL_PORT=587
DJANGO_EMAIL_HOST_USER=<SMTP account>
DJANGO_EMAIL_HOST_PASSWORD=<set directly in Render>
DJANGO_EMAIL_USE_TLS=true
DJANGO_DEFAULT_FROM_EMAIL=<verified sender address>
```

Check by registering a controlled test account and confirming that the verification email arrives. Do not use a real user’s personal data for this test.

### 3.6 Google login / Connexion Google

If Google login is enabled for production, configure:

```text
GOOGLE_CLIENT_ID=<production Google OAuth client ID>
```

Check that the OAuth client allows the official production origin and that the callback/origin configuration matches the deployed frontend. If Google login is not enabled, leave the feature disabled rather than using a placeholder.

### 3.7 Render logs to send back / Logs Render à transmettre

After the first deployment, send back a sanitized copy or screenshots of:

- Build logs showing dependency installation and migrations.
- Runtime startup logs showing Daphne started successfully.
- Health-check result for `/api/health/`.
- Any database or Redis connection errors.
- Any CORS, WebSocket, SMTP or Google OAuth errors.
- The final Render service hostname, without exposing credentials.

Also confirm whether the Fix 1 commit `148256c` triggered a production redeploy. The repository configuration allows Render auto-deploys, but only the Render dashboard and deployment history can confirm what actually happened.

## 4. Vercel / Frontend

Open the official Vercel project that serves `https://educ-connect.vercel.app/`. Configure these variables for the **Production** environment:

```text
VITE_API_URL=https://<the-real-render-host>/api
VITE_WS_URL=wss://<the-real-render-host>/ws
```

Replace `<the-real-render-host>` with the verified Render hostname. Do not copy the hostname from a personal test project.

Check:

- Vercel shows the variables under the Production environment.
- The values contain no trailing slash after `/api` or `/ws`.
- A new production deployment is created after saving the variables.
- Browser network requests go to the verified Render backend.
- The browser console has no CORS errors.
- The chat connection uses `wss://` and reaches `/ws/chat/`.

## 5. Production deployment warning / Avertissement de déploiement

### Français

La fusion de cette Pull Request vers `main` peut déclencher un déploiement Render automatique, car `render.yaml` indique `autoDeploy: true` et `requirements.txt` est modifié dans cette branche. Fusionnez pendant une période calme, prévenez les utilisateurs si nécessaire et surveillez les logs Render jusqu’à la fin des migrations et du démarrage Daphne.

### English

Merging this Pull Request into `main` may trigger an automatic Render deployment because `render.yaml` contains `autoDeploy: true` and `requirements.txt` changes in this branch. Merge during a quiet period, notify users if needed, and watch the Render logs until migrations and Daphne startup complete.

## 6. Reply checklist / Réponse attendue

Please send back:

- The verified production Render backend URL.
- Confirmation that PostgreSQL is persistent and configured.
- Confirmation that Redis is configured.
- Confirmation that the required Render variables are present.
- Confirmation that the Vercel Production variables are present.
- The sanitized Render build/runtime logs requested above.
- Whether Fix 1 (`148256c`) triggered a production redeploy.

Do not send secret values.
