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
PYTHONUNBUFFERED=1
DATABASE_URL=<managed PostgreSQL connection string>
DJANGO_REDIS_URL=<managed Redis connection string>
```

Check each value:

- `DJANGO_DEBUG` must be exactly `False`.
- `DJANGO_ALLOWED_HOSTS` must contain the real backend hostname.
- `DJANGO_CORS_ORIGINS` must contain exactly `https://educ-connect.vercel.app`.
- `FRONTEND_URL` must contain exactly `https://educ-connect.vercel.app`.
- `PYTHONUNBUFFERED` must be exactly `1` so Render runtime/access logs are emitted promptly.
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
VITE_API_URL=https://educonnect-backend-whvh.onrender.com/api
VITE_WS_URL=wss://educonnect-backend-whvh.onrender.com/ws
```

The values above are the currently verified working Render service values. If the production service changes, replace the hostname with the verified Render hostname; do not copy it from a personal test project.
`VITE_API_URL` is used as-is as the Axios `baseURL`, so it must include the backend `/api` prefix and must not have a trailing slash.

Check:

- Vercel shows the variables under the Production environment.
- `VITE_API_URL` must end with `/api`, without a trailing slash after it. `ENDPOINTS` in `frontend/src/config/api.js` provide the `/auth/...`, `/users/...`, and other path suffixes; the resulting requests must reach paths such as `/api/auth/register/`.
- `VITE_WS_URL` must end with `/ws`, without a trailing slash.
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

## 8. Email, persistence, and post-deploy smoke test / Email, persistence et test de fumée

### Français

Avec `DJANGO_DEBUG=False`, l'absence de `DJANGO_EMAIL_HOST` déclenche un avertissement
au démarrage et utilise le backend email console de Django. Cela ne désactive pas la
vérification : les nouveaux comptes restent bloqués tant que le code n'est pas reçu et
saisi. Configurez dans Render :

```text
DJANGO_EMAIL_HOST=<hôte SMTP>
DJANGO_EMAIL_PORT=587
DJANGO_EMAIL_HOST_USER=<compte SMTP>
DJANGO_EMAIL_HOST_PASSWORD=<secret saisi uniquement dans Render>
DJANGO_EMAIL_USE_TLS=true
DJANGO_DEFAULT_FROM_EMAIL=<adresse expéditeur vérifiée>
```

`DATABASE_URL` doit pointer vers PostgreSQL persistant. Ne réinitialisez jamais,
n'effacez jamais et ne recréez jamais la base de production. N'utilisez pas le fallback
SQLite ni une base de test personnelle. Les migrations doivent être appliquées vers
l'avant et conservées dans les logs de déploiement.

Après chaque déploiement, vérifiez avec des comptes de test contrôlés :

1. Inscription et réception de l'email de vérification.
2. Saisie du code, vérification réussie et nouvelle connexion.
3. Accès au tableau de bord authentifié.
4. Création d'événement refusée pour un utilisateur normal (`403`).
5. Modification du post d'un autre utilisateur refusée (`403`).
6. Événements, notifications et échange de messages entre deux comptes.
7. `/api/health/` répond `{"status":"ok"}`.
8. Logs Render vérifiés pour PostgreSQL, Redis, SMTP, CORS et WebSocket.

### English

With `DJANGO_DEBUG=False`, a missing `DJANGO_EMAIL_HOST` produces a startup warning
and uses Django's console email backend. Verification is not bypassed: new accounts
remain blocked until the code is delivered and entered. Configure the SMTP variables
above directly in Render; never commit or send their secret values.

`DATABASE_URL` must point to persistent production PostgreSQL. Never reset, drop, or
recreate the production database. Never use the SQLite fallback or a personal test
database. Apply migrations forward-only and retain the deployment logs.

After every deployment, run the same smoke checklist: register, receive and enter the
verification code, log in, confirm normal-user event creation is denied (`403`), confirm
editing another user's post is denied (`403`), test events/notifications/two-user chat,
check `/api/health/`, and inspect Render logs for database, Redis, SMTP, CORS, and
WebSocket errors.

## 9. Email provider choice / Choix du fournisseur email

### Français

Render Free bloque les ports SMTP sortants 25, 465 et 587. Un plan payant permet
465/587, mais le port 25 reste bloqué. Choisissez une seule option :

**Option A — HTTPS (recommended on Render Free): Resend or Brevo**

Resend:

```text
DJANGO_EMAIL_PROVIDER=resend
RESEND_API_KEY=<secret Render uniquement>
DJANGO_DEFAULT_FROM_EMAIL=<domaine expéditeur vérifié>
```

Brevo:

```text
DJANGO_EMAIL_PROVIDER=brevo
BREVO_API_KEY=<secret Render uniquement>
DJANGO_DEFAULT_FROM_EMAIL=<domaine expéditeur vérifié>
```

**Option B — SMTP (paid Render plan only):**

```text
DJANGO_EMAIL_PROVIDER=smtp
DJANGO_EMAIL_HOST=<hôte SMTP>
DJANGO_EMAIL_PORT=465 ou 587
DJANGO_EMAIL_HOST_USER=<compte SMTP>
DJANGO_EMAIL_HOST_PASSWORD=<secret Render uniquement>
DJANGO_EMAIL_USE_TLS=true
DJANGO_DEFAULT_FROM_EMAIL=<domaine expéditeur vérifié>
```

Ne configurez pas seulement `DJANGO_EMAIL_PROVIDER` sans sa clé/API ou ses paramètres
SMTP : le backend affichera un avertissement et les nouveaux comptes resteront bloqués.

### English

Render Free blocks outbound SMTP ports 25, 465, and 587. Paid plans allow 465/587,
but port 25 remains blocked. Choose one option:

**Option A — HTTPS (recommended on Render Free): Resend or Brevo**

Use the exact variables shown above. The HTTPS API avoids SMTP port restrictions.

**Option B — SMTP (paid Render plan only)**

Use the exact SMTP variables shown above. Never put API keys or SMTP passwords in Git.

If the provider is selected without its key or configuration, startup logs a warning;
verification is never bypassed and new users remain blocked until email works.

## 10. Free plans / Offres gratuites

### Français

**PostgreSQL Render Free : non acceptable pour les données réelles.** Une base
PostgreSQL Render Free expire 30 jours après sa création. Après la période de grâce de
14 jours, les données sont supprimées et il n'y a pas de sauvegardes. Choisissez l'une
de ces options avant d'utiliser la production :

1. Un PostgreSQL Render payant avec sauvegardes et conservation persistante.
2. Un PostgreSQL managé externe sans expiration, connecté par `DATABASE_URL`.

Attention : la configuration actuelle de `settings.py` détecte PostgreSQL via
`DATABASE_URL`, mais ne transmet pas encore les paramètres de requête comme
`?sslmode=require` à Django. Pour un PostgreSQL externe qui exige SSL, une modification
de code sera nécessaire avant le déploiement. Ne contournez pas cette exigence en
supprimant `sslmode=require`.

**Render Free Key Value / Redis.** Le Key Value Free est en mémoire uniquement. Il peut
servir de couche Channels temporaire, car aucune donnée métier importante n'est stockée
dans Redis : les messages de chat sont enregistrés en base. Toutefois, les groupes
WebSocket sont perdus au redémarrage et cette configuration ne convient pas à une
montée en charge multi-instance.

**Disque du service web.** Les services web Free n'ont pas de disque persistant. Les
avatars utilisateurs (`avatars/`) et logos d'établissements (`schools/logos/`) stockés
avec Django peuvent disparaître après redéploiement ou redémarrage. Le plus petit
correctif sûr est de configurer un stockage objet externe compatible S3 ou Cloudinary.
Ce correctif n'est pas implémenté dans cette PR.

**Sommeil du service.** Après environ 15 minutes sans activité, le service peut dormir
et la première requête peut être lente. L'interface actuelle n'affiche pas de message
« serveur en réveil » et ne réessaie pas les timeouts ou erreurs 5xx ; elle affiche des
messages d'erreur génériques. Une amélioration UI/retry est nécessaire, mais n'est pas
implémentée dans cette PR.

**Email.** Préférez Resend ou Brevo via HTTPS avec une adresse expéditeur vérifiée.
L'utilisation d'une adresse Gmail dans `From` via un fournisseur tiers peut être
refusée ou classée comme spam. Utilisez un domaine expéditeur vérifié.

### English

**Render Free PostgreSQL is not acceptable for real data.** A Render Free PostgreSQL
database expires 30 days after creation. After a 14-day grace period, the data is
deleted and there are no backups. Before production use, choose either:

1. Paid Render PostgreSQL with persistence and backups.
2. An external managed PostgreSQL database with no expiry, connected through
   `DATABASE_URL`.

The current `settings.py` detects PostgreSQL from `DATABASE_URL`, but it does not yet
forward URL query parameters such as `?sslmode=require` to Django. External PostgreSQL
that requires SSL needs a future code change before deployment. Do not remove
`sslmode=require` to hide the problem.

**Render Free Key Value / Redis.** Free Key Value is in-memory only. It is acceptable
as a temporary Channels layer because no important business state is stored in Redis;
chat messages are persisted in the database. WebSocket groups are lost on restart,
however, and this is not suitable for multi-instance scaling.

**Web service disk.** Free web services have no persistent disk. User avatars
(`avatars/`) and school logos (`schools/logos/`) stored through Django may disappear
after a restart or redeploy. The smallest safe fix is external S3-compatible object
storage or Cloudinary. This PR does not implement that fix.

**Service sleep.** After roughly 15 minutes idle, the service may sleep and the first
request may be slow. The current frontend has no friendly “server waking up” message
and does not retry timeouts or 5xx responses; it shows generic errors. UI/retry work is
required but is not included in this PR.

**Email.** Prefer Resend or Brevo over HTTPS with a verified sender address. Sending
`From` a Gmail address through a third-party provider may be rejected or delivered to
spam. Use a verified sender domain.
