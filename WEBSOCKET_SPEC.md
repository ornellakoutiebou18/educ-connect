# ⚡ EduConnect — Spécification WebSocket (Django Channels)

> **Stack** : Django Channels 4.x + Redis (channel layer)  
> **Protocole** : WebSocket via `wss://`  
> **Auth** : JWT passé en query string ou header lors de la connexion  
> **Format** : JSON

---

## 🔌 Connexion générale

```
wss://api.educonnect.bf/ws/<namespace>/?token=<access_token>
```

Le token JWT est requis pour toute connexion. Une connexion sans token valide sera immédiatement fermée avec le code `4001`.

---

## 💬 Chat — Consumer `/ws/chat/`

### Connexion

```
wss://api.educonnect.bf/ws/chat/?token=<access_token>
```

À la connexion, le serveur inscrit automatiquement l'utilisateur dans son groupe personnel :
```
group: chat_<user_uuid>
```

---

### 📤 Messages envoyés par le client

#### Envoyer un message
```json
{
  "type": "chat.send",
  "destinataire_id": "uuid",
  "contenu": "Bonjour !"
}
```

#### Marquer les messages comme lus
```json
{
  "type": "chat.mark_read",
  "contact_id": "uuid"
}
```

#### Indiquer "en train d'écrire"
```json
{
  "type": "chat.typing",
  "contact_id": "uuid",
  "is_typing": true
}
```

---

### 📥 Messages reçus du serveur

#### Nouveau message reçu
```json
{
  "type": "chat.message",
  "id": "uuid",
  "expediteur_id": "uuid",
  "contenu": "Bonjour !",
  "timestamp": "14:32",
  "date": "Aujourd'hui",
  "statut": "delivered"
}
```

#### Confirmation d'envoi
```json
{
  "type": "chat.sent",
  "message_id": "uuid",
  "statut": "sent",
  "timestamp": "14:32"
}
```

#### Mise à jour statut message
```json
{
  "type": "chat.status",
  "message_id": "uuid",
  "statut": "read"
}
```

#### Indicateur de frappe
```json
{
  "type": "chat.typing",
  "contact_id": "uuid",
  "is_typing": true
}
```

#### Utilisateur en ligne / hors ligne
```json
{
  "type": "chat.presence",
  "user_id": "uuid",
  "en_ligne": true,
  "derniere_connexion": "2026-06-12T14:30:00Z"
}
```

---

### Codes de déconnexion WebSocket

| Code | Raison |
|------|--------|
| `4000` | Erreur serveur |
| `4001` | Token invalide ou expiré |
| `4003` | Compte suspendu |
| `4004` | Trop de connexions simultanées |

---

## 🔔 Notifications — Consumer `/ws/notifications/`

### Connexion

```
wss://api.educonnect.bf/ws/notifications/?token=<access_token>
```

---

### 📥 Messages reçus du serveur

#### Nouvelle notification
```json
{
  "type": "notification.new",
  "id": "uuid",
  "notif_type": "message",
  "titre": "Nouveau message",
  "contenu": "Ibrahim vous a envoyé un message.",
  "icon": "💬",
  "lien": "/chat/uuid",
  "est_lue": false,
  "date_creation": "2026-06-12T10:00:00Z",
  "temps_relatif": "À l'instant"
}
```

#### Mise à jour du badge (compteur)
```json
{
  "type": "notification.count",
  "non_lues": 3
}
```

#### Types de notifications possibles
| `notif_type` | Déclencheur |
|---|---|
| `message` | Nouveau message reçu |
| `invitation` | Invitation de chat reçue |
| `invitation_accepted` | Invitation acceptée |
| `event` | Nouvel événement dans ta ville |
| `event_reminder` | Rappel d'événement dans 24h |
| `community` | Réponse à ton post |
| `school` | Mise à jour d'un établissement favori |
| `system` | Annonce de la plateforme |
| `verification` | Statut de vérification mis à jour |

---

### 📤 Messages envoyés par le client

#### Marquer une notification comme lue
```json
{
  "type": "notification.read",
  "notification_id": "uuid"
}
```

#### Marquer toutes comme lues
```json
{
  "type": "notification.read_all"
}
```

---

## 👥 Présence — Consumer `/ws/presence/`

Optionnel. Gère le statut "en ligne" des utilisateurs.

```
wss://api.educonnect.bf/ws/presence/?token=<access_token>
```

### 📥 Événements reçus

```json
{
  "type": "presence.update",
  "user_id": "uuid",
  "en_ligne": true
}
```

---

## 🛠️ Implémentation Frontend actuelle

Le frontend utilise actuellement un système **simulé** basé sur `localStorage` et `setTimeout` pour les fonctionnalités temps réel. Voici comment les remplacer :

### Connexion WebSocket (à implémenter dans `src/services/websocket.js`)

```javascript
// src/services/websocket.js — À créer lors de l'intégration backend

class WebSocketService {
  constructor() {
    this.chatSocket = null
    this.notifSocket = null
    this.listeners = {}
  }

  connect(token) {
    const WS_BASE = import.meta.env.VITE_WS_URL || 'wss://api.educonnect.bf/ws'

    // Chat WebSocket
    this.chatSocket = new WebSocket(`${WS_BASE}/chat/?token=${token}`)
    this.chatSocket.onmessage = (e) => this._dispatch(JSON.parse(e.data))
    this.chatSocket.onclose = (e) => console.warn('Chat WS fermé', e.code)

    // Notifications WebSocket
    this.notifSocket = new WebSocket(`${WS_BASE}/notifications/?token=${token}`)
    this.notifSocket.onmessage = (e) => this._dispatch(JSON.parse(e.data))
    this.notifSocket.onclose = (e) => console.warn('Notif WS fermé', e.code)
  }

  sendChatMessage(destinataireId, contenu) {
    this._send(this.chatSocket, {
      type: 'chat.send',
      destinataire_id: destinataireId,
      contenu
    })
  }

  sendTyping(contactId, isTyping) {
    this._send(this.chatSocket, {
      type: 'chat.typing',
      contact_id: contactId,
      is_typing: isTyping
    })
  }

  on(eventType, callback) {
    if (!this.listeners[eventType]) this.listeners[eventType] = []
    this.listeners[eventType].push(callback)
    return () => {
      this.listeners[eventType] = this.listeners[eventType].filter(cb => cb !== callback)
    }
  }

  _send(socket, data) {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(data))
    }
  }

  _dispatch(data) {
    const handlers = this.listeners[data.type] || []
    handlers.forEach(cb => cb(data))
  }

  disconnect() {
    this.chatSocket?.close()
    this.notifSocket?.close()
  }
}

export const wsService = new WebSocketService()
```

### Intégration dans le store Zustand

Lors du login, appeler `wsService.connect(accessToken)`.  
Lors du logout, appeler `wsService.disconnect()`.

Les composants s'abonnent avec :
```javascript
useEffect(() => {
  const unsubscribe = wsService.on('chat.message', (data) => {
    // Ajouter le message au store
  })
  return unsubscribe
}, [])
```

---

## 🔑 Variables d'environnement nécessaires

Ajouter dans `.env.local` :
```env
VITE_API_URL=https://api.educonnect.bf/api/v1
VITE_WS_URL=wss://api.educonnect.bf/ws
VITE_USE_MOCK_API=false
```

---

## ⚙️ Configuration Django Channels

```python
# settings.py

INSTALLED_APPS = [
    ...
    'channels',
]

ASGI_APPLICATION = 'educonnect.asgi.application'

CHANNEL_LAYERS = {
    'default': {
        'BACKEND': 'channels_redis.core.RedisChannelLayer',
        'CONFIG': {
            'hosts': [('redis', 6379)],
        },
    },
}
```

```python
# routing.py
from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/chat/$', consumers.ChatConsumer.as_asgi()),
    re_path(r'ws/notifications/$', consumers.NotificationConsumer.as_asgi()),
    re_path(r'ws/presence/$', consumers.PresenceConsumer.as_asgi()),
]
```

---

*Documentation générée le 12 Juin 2026 — EduConnect Frontend Team*
