# 🎓 EduConnect — Plateforme Sociale & Académique

> **L'écosystème social et d'orientation des bacheliers et étudiants au Burkina Faso.**  
> EduConnect connecte les futurs étudiants aux universités, favorise l'entraide communautaire, sécurise les échanges privés entre étudiants vérifiés et centralise les événements académiques et culturels.

---

## 📑 Table des Matières

1. [Aperçu & Fonctionnalités clés](#-aperçu--fonctionnalités-clés)
2. [Structure Frontoffice vs Backoffice](#-structure-frontoffice-vs-backoffice)
3. [Workflow des Utilisateurs & Rôles](#-workflow-des-utilisateurs--rôles)
4. [Architecture Technique & Scalabilité](#-architecture-technique--scalabilité)
5. [Sécurité & Protection des Données](#-sécurité--protection-des-données)
6. [Déploiement Continu & Mises à Jour Automatiques](#-déploiement-continu--mises-à-jour-automatiques-chez-les-utilisateurs)
7. [Installation & Démarrage en Local](#-installation--démarrage-en-local)
8. [Suites de Tests](#-suites-de-tests)
9. [Variables d'Environnement](#-variables-denvironnement)

---

## 🌟 Aperçu & Fonctionnalités Clés

- **🏛️ Vitrine Universitaire (School Pub)** : Répertoire interactif des universités et instituts supérieurs du Burkina Faso (filières, frais d'inscription, accréditations CAMES, avis vérifiés). Accessible en **1 clic** depuis la page d'accueil.
- **💬 Messagerie Privée Sécurisée** : Système de chat bidirectionnel avec gestion des demandes de contact (invitations préalables) pour protéger les étudiants contre le harcèlement et le spam.
- **🤝 Espaces Communautaires Dédiés** : Forums d'échange par thématique (*Orientation, Logement, Bourses, Vie sociale, Cours, Stages*) séparés entre bacheliers et étudiants du supérieur.
- **🎉 Gestion des Événements** : Hackathons, journées portes ouvertes, conférences, soirées d'intégration avec système d'inscription en direct et calcul de jauge en temps réel.
- **🔔 Notifications Intelligentes** : Alertes automatiques en cas de réponse à une discussion, réception d'un message, invitation acceptée ou rappel d'événement.
- **⚡ Règle des 3 Clics** : Tout le contenu essentiel (Tableau de bord, Universités, Événements, Communautés) est accessible en 1 à 2 clics maximum dès l'arrivée sur la plateforme.

---

## 🏢 Structure Frontoffice vs Backoffice

L'application est découpée en deux espaces ergonomiques et complémentaires :

```
┌────────────────────────────────────────────────────────────────────────┐
│                              EDUCONNECT                                │
├───────────────────────────────────┬────────────────────────────────────┤
│       FRONTOFFICE (Utilisateurs)  │       BACKOFFICE (Gestionnaires)   │
├───────────────────────────────────┼────────────────────────────────────┤
│ • Landing Page & Présentation     │ • Dashboard Métriques & Stats      │
│ • Showcase Écoles (/school-pub)   │ • Validation Pièces d'identité     │
│ • Tableau de bord personnel       │ • Modération Posts & Signalements  │
│ • Forums Bacheliers & Étudiants   │ • Gestion Établissements & Offres  │
│ • Chat privé & Invitations        │ • Gestion Événements Officiels     │
│ • Événements & Billetterie        │ • Console Django Admin (/admin/)   │
│ • Profil & Suivi de compte        │                                    │
└───────────────────────────────────┴────────────────────────────────────┘
```

### 1. Le Frontoffice
Dédié aux visiteurs, bacheliers et étudiants :
- **Page d'Accueil (`LandingPage.jsx`)** : Présentation du projet, statistiques de la communauté, actualités récentes, accès direct 1-clic aux universités partenaires et au formulaire d'inscription.
- **Showcase des Universités (`SchoolPubPage.jsx`)** : Filtrage par ville, type d'établissement (public/privé), diplômes et recherche multicritères.
- **Espace Communauté (`CommunityPage.jsx`)** : Discussions dynamiques avec pagination, compteurs réels d'utilisateurs connectés, filtres par thèmes et création de sujets.
- **Messagerie Interne (`ChatPage.jsx`)** : Interface de chat réactive avec vérification mutuelle des contacts et synchronisation en direct.
- **Tableau de Bord (`DashboardPage.jsx`)** : Résumé personnalisé de l'étudiant avec ses établissements favoris, ses événements à venir et ses dernières interactions.

### 2. Le Backoffice
Dédié aux administrateurs et modérateurs de la plateforme :
- **Backoffice Applicatif React (`/admin`)** : Interface moderne réservée aux utilisateurs ayant le rôle `admin` :
  - Validation des justificatifs d'inscription (carte étudiante, attestation du bac).
  - Gestion des fiches d'universités (ajout de nouvelles filières, accréditations).
  - Modération des signalements communautaires (suppression de contenu abusif, avertissement).
  - Métriques d'adoption (taux d'engagement, inscriptions journalières).
- **Backoffice Système Django (`/admin/`)** : Interface native Django protégée par mot de passe administrateur pour la maintenance bas niveau de la base de données, l'attribution des droits et la purge des tokens révoqués.

---

## 👥 Workflow des Utilisateurs & Rôles

### La plateforme a-t-elle besoin d'un administrateur ?
**Oui, un rôle administrateur est indispensable.**  
EduConnect se distingue des réseaux sociaux génériques par sa **garantie de confiance** : pour éviter les arnaques au faux logement étudiant ou les usurpations d'identité, les administrateurs valident manuellement les justificatifs des étudiants pour leur attribuer le badge officiel **Vérifié**. De plus, les administrateurs garantissent la conformité des informations publiées par les universités partenaires.

### Les 3 Types d'Utilisateurs

```mermaid
flowchart TD
    Visiteur[Visiteur Non Connecté] -->|Inscription étape 1| ChoixRole{Choix du Rôle}
    
    ChoixRole -->|Bachelier| FormBachelier[Profil Bachelier]
    ChoixRole -->|Étudiant| FormEtudiant[Profil Étudiant]
    
    FormBachelier --> OTP[Vérification Code Email OTP]
    FormEtudiant --> OTP
    
    OTP --> ValidationCompte[Compte Actif]
    
    ValidationCompte --> BachelierActions[Bachelier : Pose des questions, consulte les écoles, participe aux événements]
    ValidationCompte --> EtudiantDoc[Étudiant : Dépose sa carte d'étudiant]
    
    EtudiantDoc --> AdminReview{Validation par l'Admin}
    AdminReview -->|Approuvé| BadgeVerifie[Badge Étudiant Vérifié : Conseils officiels, mentorat]
    AdminReview -->|Rejeté| EtudiantStandard[Étudiant Standard sans badge]
    
    AdminUser[Administrateur] --> Backoffice[Backoffice : Valide documents, gère écoles, modère le contenu]
```

1. **Le Bachelier 🎓** :
   - Explore les universités et formations du Burkina Faso.
   - Pose des questions d'orientation dans l'espace communautaire bacheliers.
   - Entre en contact sécurisé avec des étudiants aînés pour obtenir des retours d'expérience.
2. **L'Étudiant 📚** :
   - Partage la réalité de ses cours, son campus, les astuces logement et bourses.
   - Soumet son justificatif académique pour recevoir le badge **Étudiant Vérifié**.
   - Crée et participe à des événements étudiants (hackathons, clubs, sorties).
3. **L'Administrateur 🛡️** :
   - Supervise la plateforme, valide les pièces d'identité déposées.
   - Administre les profils des universités partenaires.
   - Modère les contenus et résout les signalements d'utilisateurs.

---

## ⚙️ Architecture Technique & Scalabilité

L'application repose sur un découpage fullstack moderne et découplé :

```
┌─────────────────────────────────┐           ┌───────────────────────────────────┐
│     FRONTEND (SPA React 19)     │           │     BACKEND (Django REST + ASGI)  │
│                                 │           │                                   │
│  • React 19 + Vite 8            │   HTTPS   │  • Django 6 + DRF                 │
│  • Tailwind CSS v4              │  REST API │  • Django Channels (Daphne/ASGI)  │
│  • Zustand v5 (Store unifié)    ├──────────►│  • JWT Auth (SimpleJWT)           │
│  • Auto Update Notifier         │           │  • Whitenoise                     │
│  • Hébergement : Vercel / CF    │   WSS     │  • Hébergement : Render / Docker  │
│                                 │◄─────────►│                                   │
└─────────────────────────────────┘ WebSockets└─────────────────┬─────────────────┘
                                                                │
                                    ┌───────────────────────────┴─────────────────┐
                                    │               PERSISTANCE                   │
                                    │                                             │
                                    │  • Base : SQLite (Dev) / PostgreSQL (Prod)  │
                                    │  • Cache / WebSockets : Redis               │
                                    └─────────────────────────────────────────────┘
```

### Scalabilité & Prise en charge multi-utilisateurs
- **Base de Données Dynamique** : Le fichier `backend/config/educonnect_backend/settings.py` est configuré avec un basculement transparent :
  - **Local** : Utilise SQLite (`backend/db.sqlite3`) sans aucune dépendance externe.
  - **Production** : Dès que la variable `DATABASE_URL` est renseignée (ex: Render PostgreSQL, Supabase, Neon, AWS RDS), l'application bascule instantanément sur un moteur **PostgreSQL** taillé pour des centaines de milliers de requêtes concurrentes.
- **Messagerie Temps Réel (WebSockets)** : Compatible avec un cluster **Redis** via `DJANGO_REDIS_URL` pour la diffusion massive de messages entre instances multiples.

---

## 🔒 Sécurité & Protection des Données

1. **Authentification JWT Robuste** :
   - Tokens d'accès éphémères (durée de validité courte).
   - Refresh tokens à usage unique enregistrés avec **liste noire côté serveur** (`rest_framework_simplejwt.token_blacklist`). Une déconnexion invalide immédiatement toute la session.
2. **Gestion des Mots de Passe** :
   - Hashage fort via l'algorithme standard **PBKDF2 SHA256**.
   - Procédure de réinitialisation de mot de passe sécurisée avec token UUID à usage unique et date d'expiration stricte.
3. **Vérification Email par OTP** :
   - Code à 6 chiffres généré cryptographiquement et expédié par email lors de l'inscription.
4. **Cloisonnement CORS & Sécurité Web** :
   - Protection CSRF et en-têtes HTTP de sécurité (`X-Content-Type-Options`, `X-Frame-Options: DENY`, `SECURE_PROXY_SSL_HEADER`).
   - Liste blanche stricte des origines frontend autorisées (`CORS_ALLOWED_ORIGINS`).
5. **Protection Anti-Abus (Rate Limiting)** :
   - Throttling DRF automatique (`AnonRateThrottle` à 20 req/h pour bloquer les robots, `UserRateThrottle` pour les utilisateurs authentifiés).

---

## 🚀 Déploiement Continu & Mises à Jour Automatiques chez les Utilisateurs

Si vous déployez le frontend sur **Vercel** ou **Cloudflare Pages**, et le backend sur **Render** ou un **VPS Docker** :

### Comment l'application se met-elle à jour chez les utilisateurs sans friction ?
Dans une application React (Single Page Application), quand une nouvelle version est déployée en ligne, les utilisateurs ayant déjà l'application ouverte dans un onglet conservent parfois en cache l'ancienne version.

EduConnect intègre un **mécanisme de détection de mise à jour automatique en temps réel** :
1. **À chaque compilation Vite (`npm run build`)** : Un plugin custom génère automatiquement un manifeste d'horodatage unique `dist/version.json`.
2. **Côté Navigateur (`UpdateNotifier.jsx`)** : L'application interroge ce fichier en arrière-plan toutes les 60 secondes ainsi qu'à chaque fois que l'utilisateur revient sur l'onglet de navigation.
3. **Notification élégante et non intrusive** : Si une nouvelle version est détectée sur Vercel/Cloudflare, une bannière flottante s'affiche discrètement en bas de l'écran :
   > 🚀 **Mise à jour disponible** : Une nouvelle version d'EduConnect a été déployée avec des correctifs et améliorations.  
   > `[Plus tard]` &nbsp;&nbsp;&nbsp; `[Mettre à jour maintenant]`
4. **Rechargement fluide** : Un clic sur *"Mettre à jour maintenant"* rafraîchit l'application avec la dernière version sans interrompre la session active de l'utilisateur.

---

## 💻 Installation & Démarrage en Local

### Prérequis
- Python 3.12+
- Node.js 20+ et npm

### 1. Cloner le projet
```bash
git clone https://github.com/ornellakoutiebou18/educ-connect.git
cd educ-connect
```

### 2. Démarrer le Backend (Django)
```bash
cd backend

# Créer et activer l'environnement virtuel
python -m venv venv

# Sous Windows PowerShell :
.\venv\Scripts\Activate.ps1
# Sous Linux/macOS :
source venv/bin/activate

# Installer les dépendances
pip install -r requirements.txt

# Appliquer les migrations
python manage.py migrate

# Lancer le serveur de développement
python manage.py runserver
```
*Le backend sera accessible sur : `http://localhost:8000` (API sur `http://localhost:8000/api`).*

### 3. Démarrer le Frontend (React Vite)
Dans un nouveau terminal :
```bash
cd frontend

# Installer les paquets
npm install

# Démarrer en mode développement
npm run dev
```
*Le frontend sera accessible sur : `http://localhost:5173`.*

---

## 🧪 Suites de Tests

Le projet dispose d'une couverture complète de tests automatisés validant la conformité de bout en bout :

### 1. Tests Frontend (Vitest)
```bash
cd frontend
npm test
```
*Exécute les 34 tests unitaires couvrant le store Zustand, l'authentification, les flux d'inscription, les adaptateurs d'API et la gestion d'erreurs.*

### 2. Compilation de Production Frontend
```bash
cd frontend
npm run build
```
*Valide la compilation des 1800+ modules, la minification CSS/JS et l'émission du fichier de version.*

### 3. Tests Backend (Django)
```bash
cd backend
python manage.py test
```
*Exécute la suite de tests Django ainsi que le smoke test complet de 30 contrôles validant l'ensemble des endpoints REST.*

---

## 🔐 Variables d'Environnement

### Frontend (`frontend/.env.local` ou Dashboard Vercel)
| Variable | Description | Exemple |
|---|---|---|
| `VITE_API_URL` | URL de base de l'API backend Django REST | `https://api.educonnect.bf/api` |
| `VITE_WS_URL` | URL du serveur WebSocket Django Channels | `wss://api.educonnect.bf/ws` |

### Backend (`backend/.env` ou Dashboard Render)
| Variable | Description | Exemple |
|---|---|---|
| `DJANGO_SECRET_KEY` | Clé secrète de chiffrement Django | `votre-cle-secrete-tres-longue` |
| `DJANGO_DEBUG` | Mode débug (`True` en local, `False` en prod) | `False` |
| `DJANGO_ALLOWED_HOSTS` | Domaines autorisés séparés par des virgules | `api.educonnect.bf,localhost` |
| `DJANGO_CORS_ORIGINS` | URLs frontend autorisées à appeler l'API | `https://educonnect.vercel.app` |
| `DATABASE_URL` | Chaîne de connexion PostgreSQL (prod) | `postgresql://user:pass@host:5432/db` |
| `DJANGO_REDIS_URL` | Chaîne de connexion Redis pour Channels | `redis://default:pass@host:6379` |
| `GOOGLE_CLIENT_ID` | Client ID OAuth Google pour connexion rapide | `votre-client-id.apps.googleusercontent.com` |

---

## 📄 Licence & Contribution

Projet développé avec passion pour la communauté étudiante du Burkina Faso.  
Tous droits réservés © 2026 EduConnect.
