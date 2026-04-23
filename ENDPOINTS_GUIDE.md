# 📚 Guide des Endpoints API - EduConnect Backend

## 🎯 C'est quoi un endpoint ?

Un **endpoint API** est simplement une URL qui expose les données de votre backend pour que le frontend (ou d'autres clients) puisse les consulter, créer, modifier ou supprimer.

Exemple : `http://localhost:8000/api/events/` est un endpoint qui retourne tous les événements.

---

## ✅ Ats vous tester

### 1. **Admin Django** (Interface graphique)
- URL: http://localhost:8000/admin/
- Identifiants: `admin` / `admin123`
- **C'est quoi?** Une interface web offerte par Django pour gérer vos données sans code
- **Comment l'utiliser?** Connectez-vous et explorez les modèles (Événements, Utilisateurs, etc.)

---

### 2. **API REST (JSON)** - Endpoints

#### **A. Lister tous les événements**
```
GET http://localhost:8000/api/events/
```

**Réponse attendue (JSON):**
```json
[
  {
    "id": 1,
    "titre": "Porte Ouverte 2026",
    "description": "Venez découvrir notre établissement",
    "date_debut": "2026-04-29T03:43:19Z",
    "date_fin": "2026-04-29T07:43:19Z",
    "lieu": "Amphithéâtre principal",
    "type": "porte_ouverte",
    "nombre_participants": 2
  }
]
```

**C'est quoi?** Récupère la liste complète des événements au format JSON.

---

#### **B. Obtenir UN événement donné**
```
GET http://localhost:8000/api/events/1/
```

**Réponse attendue:**
```json
{
  "id": 1,
  "titre": "Porte Ouverte 2026",
  "description": "Venez découvrir notre établissement",
  "date_debut": "2026-04-29T03:43:19Z",
  "date_fin": "2026-04-29T07:43:19Z",
  "lieu": "Amphithéâtre principal",
  "type": "porte_ouverte",
  "nombre_participants": 2
}
```

**C'est quoi?** Récupère les détails d'un seul événement (ID=1).

---

#### **C. Créer un nouvel événement**
```
POST http://localhost:8000/api/events/
Content-Type: application/json

{
  "titre": "Forum Scientifique",
  "description": "Un forum pour les passionnés de sciences",
  "date_debut": "2026-05-10T10:00:00Z",
  "date_fin": "2026-05-10T14:00:00Z",
  "lieu": "Salle des conférences",
  "type": "forum",
  "etablissement": 1
}
```

**Réponse:**
```json
{
  "id": 2,
  "titre": "Forum Scientifique",
  ...
}
```

**C'est quoi?** Crée un nouvel événement dans la base de données. Remarque: en production, ceci nécessiterait une authentification.

---

#### **D. Mettre à jour un événement**
```
PUT http://localhost:8000/api/events/1/
Content-Type: application/json

{
  "titre": "Porte Ouverte 2026 - ÉDITION SPÉCIALE",
  "description": "Venez découvrir notre établissement (ÉDITION SPÉCIALE)",
  "date_debut": "2026-04-29T03:43:19Z",
  "date_fin": "2026-04-29T07:43:19Z",
  "lieu": "Amphithéâtre principal",
  "type": "porte_ouverte",
  "etablissement": 1
}
```

**C'est quoi?** Modifie complètement un événement existant.

---

#### **E. Participer à un événement** (action personnalisée)
```
POST http://localhost:8000/api/events/1/participer/
Content-Type: application/json
Authorization: Bearer <token_jwt>

{}
```

**Réponse:**
```json
{
  "message": "Inscription confirmée !"
}
```

**C'est quoi?** Une action personnalisée qui ajoute l'utilisateur connecté à la liste des participants.

---

## 🧪 Comment tester avec Postman

### Étape 1: Installer Postman
- Téléchargez depuis https://www.postman.com/downloads/

### Étape 2: Tester un endpoint GET simple
1. Ouvrez Postman
2. Créez une nouvelle requête
3. Sélectionnez **GET**
4. Entrez: `http://localhost:8000/api/events/`
5. Cliquez **Send**
6. Vous verrez la réponse JSON

### Étape 3: Tester une requête POST
1. Créez une nouvelle requête
2. Sélectionnez **POST**
3. URL: `http://localhost:8000/api/events/`
4. Allez dans **Body** → **raw** → Sélectionnez **JSON**
5. Entrez:
```json
{
  "titre": "Mon Événement",
  "description": "Test",
  "date_debut": "2026-05-01T10:00:00Z",
  "date_fin": "2026-05-01T14:00:00Z",
  "lieu": "Salle A",
  "type": "forum",
  "etablissement": 1
}
```
6. Cliquez **Send**

---

## 🌐 Comment tester avec cURL (Terminal)

### GET tous les événements
```bash
curl http://localhost:8000/api/events/
```

### POST un nouvel événement
```bash
curl -X POST http://localhost:8000/api/events/ \
  -H "Content-Type: application/json" \
  -d '{
    "titre": "Mon Événement",
    "description": "Test",
    "date_debut": "2026-05-01T10:00:00Z",
    "date_fin": "2026-05-01T14:00:00Z",
    "lieu": "Salle A",
    "type": "forum",
    "etablissement": 1
  }'
```

---

## 📊 Comprendre les codes HTTP

- **200 OK**: Succès ✅
- **201 Created**: Ressource créée ✅
- **400 Bad Request**: Erreur dans votre requête ❌
- **404 Not Found**: La ressource n'existe pas ❌
- **500 Server Error**: Erreur du serveur ❌

---

## 🔐 Authentification (JWT)

Pour les endpoints qui nécessitent une authentification:

1. **Obtenir un token JWT** (pas encore implémenté, à venir)
2. **Inclure le header**:
```
Authorization: Bearer <votre_token_jwt>
```

---

## 🎨 Visualiser les erreurs

Si vous obtenez une erreur, le serveur vous donne des indices:
```json
{
  "detail": "Invalid token"
}
```

ou

```json
{
  "error": "No module named 'rest_framework'"
}
```

Vérifiez le terminal du serveur Django (`http://localhost:8000`) pour plus de détails.

---

## ✨ Résumé de ce que vous avez maintenant

✅ **Base de données SQLite** - Les données sont sauvegardées  
✅ **Django Admin** - Gérez les données via une interface web  
✅ **API REST** - Accédez aux données via JSON  
✅ **Modèles** - Events, Users, Etablissements, Chat  
✅ **Serveur développement** - Tourne sur `http://localhost:8000`

---

## 🚀 Prochaines étapes

1. **Implémenter les endpoints manquants** (Users, Chat, Community)
2. **Ajouter l'authentification JWT** complète
3. **Créer le frontend** React/Vue qui consomme ces endpoints
4. **Tester en production** (AWS, Heroku, etc.)

