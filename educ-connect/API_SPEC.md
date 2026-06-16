# 📡 EduConnect — Spécification API REST

> **Stack backend** : Django 4.x + Django REST Framework  
> **Base URL** : `https://api.educonnect.bf/api/v1/`  
> **Auth** : JWT via `Authorization: Bearer <token>`  
> **Format** : JSON  
> **Encoding** : UTF-8

---

## 🔐 Authentification

### POST `/auth/login/`
Connexion avec email + mot de passe.

**Request body :**
```json
{
  "email": "user@example.com",
  "password": "motdepasse123"
}
```

**Response 200 :**
```json
{
  "access": "<jwt_access_token>",
  "refresh": "<jwt_refresh_token>",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "prenom": "Alima",
    "nom": "SIMPORE",
    "role": "bachelier",
    "avatar": "A",
    "avatarColor": "from-blue-500 to-indigo-600",
    "statut_verification": "verified",
    "institution": "Université BIT",
    "date_inscription": "12 Juin 2025"
  }
}
```

**Erreurs :**
- `400` — Champs manquants
- `401` — Identifiants incorrects
- `403` — Compte suspendu

---

### POST `/auth/logout/`
Révocation du refresh token.

**Request body :**
```json
{ "refresh": "<refresh_token>" }
```

**Response 205** : Reset Content

---

### POST `/auth/token/refresh/`
Renouveler l'access token.

**Request body :**
```json
{ "refresh": "<refresh_token>" }
```

**Response 200 :**
```json
{ "access": "<new_access_token>" }
```

---

### POST `/auth/register/`
Inscription d'un nouvel utilisateur.

**Request body :**
```json
{
  "email": "nouveau@example.com",
  "password": "motdepasse123",
  "prenom": "Prénom",
  "nom": "NOM",
  "role": "bachelier",
  "telephone": "+226 XX XX XX XX"
}
```

**Response 201 :**
```json
{
  "id": "uuid",
  "email": "nouveau@example.com",
  "message": "Compte créé. Vérification en attente."
}
```

---

### POST `/auth/forgot-password/`
Envoi d'un email de réinitialisation.

**Request body :**
```json
{ "email": "user@example.com" }
```

**Response 200 :**
```json
{ "message": "Email de réinitialisation envoyé." }
```

---

### GET `/auth/me/`
Récupérer les infos de l'utilisateur connecté. `[AUTH]`

**Response 200 :**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "prenom": "Alima",
  "nom": "SIMPORE",
  "role": "bachelier",
  "avatar": "A",
  "avatarColor": "from-blue-500 to-indigo-600",
  "statut_verification": "verified",
  "institution": "Université BIT",
  "bio": "Bachelier passionné de tech.",
  "telephone": "+226 70 00 00 00",
  "location": "Ouagadougou",
  "domain": "Informatique / MIAGE",
  "doc_verification": "bac_2024.pdf",
  "date_inscription": "12 Juin 2025"
}
```

---

## 👤 Profil

### GET `/profile/`
Profil de l'utilisateur connecté. `[AUTH]`

**Response 200** : Même structure que `/auth/me/`

---

### PATCH `/profile/`
Mettre à jour le profil. `[AUTH]`

**Request body (partiel) :**
```json
{
  "prenom": "Alima",
  "nom": "SIMPORE",
  "bio": "Nouvelle bio",
  "telephone": "+226 70 12 34 56",
  "location": "Bobo-Dioulasso",
  "domain": "Droit"
}
```

**Response 200** : Profil mis à jour

---

### POST `/profile/upload-document/`
Upload du document de vérification. `[AUTH]`

**Request** : multipart/form-data, champ `document`  
**Response 200 :**
```json
{ "doc_verification": "bac_2024.pdf", "statut_verification": "pending" }
```

---

## 🏫 School Pub

### GET `/schools/`
Liste des établissements avec filtres. `[AUTH]`

**Query params :**
| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Recherche par nom |
| `ville` | string | Filtrer par ville |
| `type` | string | `universite`, `ips`, `cfp`, `grande_ecole` |
| `filiere` | string | Filtrer par filière |
| `featured` | boolean | Établissements mis en avant |
| `page` | int | Pagination |

**Response 200 :**
```json
{
  "count": 45,
  "next": "/schools/?page=2",
  "previous": null,
  "results": [
    {
      "id": "uuid",
      "nom": "Université BIT",
      "type": "universite",
      "ville": "Ouagadougou",
      "logo": "/media/logos/bit.png",
      "description": "Université privée spécialisée en ingénierie...",
      "filieres": ["Informatique", "Génie Civil", "Électronique"],
      "note_moyenne": 4.2,
      "nb_etudiants": 3500,
      "featured": true,
      "sponsorise": false,
      "frais_inscription_min": 250000,
      "frais_inscription_max": 450000
    }
  ]
}
```

---

### GET `/schools/{id}/`
Détail d'un établissement. `[AUTH]`

**Response 200 :**
```json
{
  "id": "uuid",
  "nom": "Université BIT",
  "type": "universite",
  "ville": "Ouagadougou",
  "adresse": "12, Avenue Kwame N'Krumah, Ouagadougou",
  "telephone": "+226 25 30 00 00",
  "email": "contact@bit.bf",
  "site_web": "https://bit.bf",
  "logo": "/media/logos/bit.png",
  "photos_campus": ["/media/campus/bit1.jpg", "/media/campus/bit2.jpg"],
  "description": "Description complète...",
  "histoire": "Fondée en 1998...",
  "filieres": [
    { "nom": "Informatique", "duree": "3 ans", "type": "Licence" }
  ],
  "conditions_admission": ["Baccalauréat", "Test d'entrée"],
  "frais_inscription": { "min": 250000, "max": 450000, "devise": "FCFA" },
  "bourses_disponibles": true,
  "nb_etudiants": 3500,
  "note_moyenne": 4.2,
  "featured": true,
  "sponsorise": false,
  "statistiques": {
    "taux_emploi": 87,
    "taux_reussite": 92,
    "anciennete_ans": 26
  }
}
```

---

## 🗣️ Communautés

### GET `/community/posts/`
Liste des posts. `[AUTH]`

**Query params :**
| Param | Type | Description |
|-------|------|-------------|
| `type` | string | `bachelier` ou `etudiant` |
| `categorie` | string | Filtrer par catégorie |
| `search` | string | Recherche textuelle |
| `page` | int | Pagination |

**Response 200 :**
```json
{
  "count": 120,
  "results": [
    {
      "id": "uuid",
      "auteur": { "id": "uuid", "prenom": "Alima", "nom": "SIMPORE", "avatar": "A", "role": "bachelier" },
      "contenu": "Contenu du post...",
      "categorie": "questions",
      "image": null,
      "likes_count": 12,
      "commentaires_count": 5,
      "est_epingle": false,
      "est_signale": false,
      "date_creation": "2026-06-12T10:30:00Z",
      "temps_relatif": "Il y a 2 heures"
    }
  ]
}
```

---

### POST `/community/posts/`
Créer un post. `[AUTH]`

**Request body :**
```json
{
  "contenu": "Mon nouveau post...",
  "categorie": "questions",
  "type_communaute": "bachelier",
  "image": null
}
```

**Response 201** : Post créé

---

### POST `/community/posts/{id}/like/`
Liker/unliker un post. `[AUTH]`

**Response 200 :**
```json
{ "liked": true, "likes_count": 13 }
```

---

### POST `/community/posts/{id}/report/`
Signaler un post. `[AUTH]`

**Request body :**
```json
{ "raison": "Contenu inapproprié" }
```

**Response 200 :**
```json
{ "message": "Signalement enregistré." }
```

---

### GET `/community/posts/{id}/comments/`
Commentaires d'un post. `[AUTH]`

**Response 200 :**
```json
[
  {
    "id": "uuid",
    "auteur": { "prenom": "Kabore", "nom": "Odiane", "avatar": "K" },
    "contenu": "Bonne question !",
    "date_creation": "2026-06-12T11:00:00Z",
    "temps_relatif": "Il y a 1 heure"
  }
]
```

---

### POST `/community/posts/{id}/comments/`
Ajouter un commentaire. `[AUTH]`

**Request body :**
```json
{ "contenu": "Mon commentaire..." }
```

---

### GET `/community/pinned/`
Messages épinglés par type de communauté. `[AUTH]`

**Query params :** `?type=bachelier`

**Response 200 :**
```json
[
  {
    "id": "uuid",
    "titre": "📌 Règles de la communauté",
    "contenu": "Respectez les autres membres...",
    "date_creation": "2026-06-01T00:00:00Z"
  }
]
```

---

## 🎉 Événements

### GET `/events/`
Liste des événements. `[AUTH]`

**Query params :**
| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Recherche par titre |
| `type` | string | `conference`, `hackathon`, `networking`, `cultural` |
| `date_debut` | date | Après cette date |
| `ville` | string | Filtrer par ville |
| `page` | int | Pagination |

**Response 200 :**
```json
{
  "count": 30,
  "results": [
    {
      "id": "uuid",
      "titre": "Hackathon BIT 2026",
      "type": "hackathon",
      "description": "Description courte...",
      "date_debut": "2026-07-15T08:00:00Z",
      "date_fin": "2026-07-16T18:00:00Z",
      "lieu": "Campus BIT, Ouagadougou",
      "organisateur": { "id": "uuid", "nom": "Université BIT", "logo": "/media/logos/bit.png" },
      "image": "/media/events/hackathon.jpg",
      "nb_participants": 85,
      "max_participants": 200,
      "est_gratuit": true,
      "prix": null,
      "participe": false,
      "featured": true
    }
  ]
}
```

---

### GET `/events/{id}/`
Détail d'un événement. `[AUTH]`

---

### POST `/events/{id}/participate/`
S'inscrire / se désinscrire d'un événement. `[AUTH]`

**Response 200 :**
```json
{ "participe": true, "nb_participants": 86 }
```

---

## 💬 Chat Privé

### GET `/chat/users/`
Liste des utilisateurs avec qui on peut chatter. `[AUTH]`

**Response 200 :**
```json
[
  {
    "id": "uuid",
    "prenom": "Ibrahim",
    "nom": "SAWADOGO",
    "avatar": "I",
    "avatarColor": "from-emerald-500 to-teal-600",
    "role": "etudiant",
    "statut_verification": "verified",
    "institution": "Université Ouaga I",
    "en_ligne": true,
    "dernier_message": "À tout de suite !",
    "heure_dernier_msg": "14:30"
  }
]
```

---

### GET `/chat/messages/{contact_id}/`
Historique des messages avec un contact. `[AUTH]`

**Response 200 :**
```json
[
  {
    "id": "uuid",
    "expediteur": "uuid",
    "destinataire": "uuid",
    "contenu": "Bonjour !",
    "date_envoi": "2026-06-12T14:00:00Z",
    "timestamp": "14:00",
    "statut": "read"
  }
]
```

---

### POST `/chat/messages/`
Envoyer un message. `[AUTH]`

**Request body :**
```json
{
  "destinataire": "uuid",
  "contenu": "Bonjour !"
}
```

---

### GET `/chat/invitations/`
Liste des invitations reçues et envoyées. `[AUTH]`

**Response 200 :**
```json
{
  "recues": [ { "id": "uuid", "expediteur": { ... }, "message": "...", "statut": "pending", "date": "..." } ],
  "envoyees": [ { "id": "uuid", "destinataire": { ... }, "statut": "pending" } ]
}
```

---

### POST `/chat/invitations/`
Envoyer une invitation de chat. `[AUTH]`

**Request body :**
```json
{
  "destinataire": "uuid",
  "message": "Bonjour, j'aimerais échanger avec vous."
}
```

---

### PATCH `/chat/invitations/{id}/`
Accepter ou refuser une invitation. `[AUTH]`

**Request body :**
```json
{ "statut": "accepted" }
```

---

## 🔔 Notifications

### GET `/notifications/`
Liste des notifications de l'utilisateur. `[AUTH]`

**Response 200 :**
```json
[
  {
    "id": "uuid",
    "type": "message",
    "titre": "Nouveau message",
    "contenu": "Ibrahim vous a envoyé un message.",
    "icon": "💬",
    "lien": "/chat/uuid",
    "est_lue": false,
    "date_creation": "2026-06-12T10:00:00Z",
    "temps_relatif": "Il y a 30 min"
  }
]
```

---

### PATCH `/notifications/{id}/read/`
Marquer une notification comme lue. `[AUTH]`

**Response 200 :**
```json
{ "est_lue": true }
```

---

### POST `/notifications/read-all/`
Marquer toutes les notifications comme lues. `[AUTH]`

**Response 200 :**
```json
{ "updated": 5 }
```

---

## 🛡️ Administration

> Toutes les routes admin nécessitent `role=admin`

### GET `/admin/users/`
Liste de tous les utilisateurs.

**Query params :** `?role=bachelier&statut=pending&search=`

---

### PATCH `/admin/users/{id}/verify/`
Vérifier ou suspendre un compte.

**Request body :**
```json
{ "statut_verification": "verified" }
```

---

### GET `/admin/schools/`
Gestion des établissements.

### POST `/admin/schools/`
Créer un établissement.

### PATCH `/admin/schools/{id}/`
Modifier un établissement.

### DELETE `/admin/schools/{id}/`
Supprimer un établissement.

---

### GET `/admin/events/`
Tous les événements (y compris non publiés).

### PATCH `/admin/events/{id}/`
Modérer un événement.

---

### GET `/admin/moderation/reports/`
Signalements en attente de modération.

### PATCH `/admin/moderation/reports/{id}/`
Traiter un signalement.

**Request body :**
```json
{ "action": "dismiss", "note": "Contenu conforme." }
```

---

### GET `/admin/statistics/`
Statistiques globales de la plateforme.

**Response 200 :**
```json
{
  "total_users": 12430,
  "users_verified": 9870,
  "total_schools": 45,
  "total_events": 320,
  "total_posts": 5600,
  "new_users_this_week": 142,
  "active_conversations": 890
}
```

---

## 📋 Codes d'erreur standard

| Code | Signification |
|------|---------------|
| `200` | Succès |
| `201` | Ressource créée |
| `204` | Suppression réussie |
| `400` | Données invalides |
| `401` | Non authentifié |
| `403` | Permission refusée |
| `404` | Ressource introuvable |
| `409` | Conflit (ex : email déjà utilisé) |
| `429` | Trop de requêtes (rate limit) |
| `500` | Erreur serveur |

**Format d'erreur standard :**
```json
{
  "error": "INVALID_CREDENTIALS",
  "message": "Email ou mot de passe incorrect.",
  "details": {}
}
```

---

## 🔗 Headers requis

```
Authorization: Bearer <access_token>
Content-Type: application/json
Accept: application/json
X-Requested-With: XMLHttpRequest
```

---

*Documentation générée le 12 Juin 2026 — EduConnect Frontend Team*
