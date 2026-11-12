// ── src/pages/user/ChatPage.jsx ──────────────────────────────────────────────
import { useEffect, useState, useRef } from 'react'
import UserLayout from '../../layouts/UserLayout'
import { useAuthStore } from '../../store/authStore'
import { Link } from 'react-router-dom'
import ConversationList from '../../components/chat/ConversationList'
import MessageBubble from '../../components/chat/MessageBubble'
import ChatInput from '../../components/chat/ChatInput'
import { useChatWebSocket } from '../../hooks/useChatWebSocket'

export default function ChatPage() {
  const {
    currentUser,
    users,
    invitations,
    messages,
    activeContactId,
    typingContact,
    isAuthenticated,
    fetchInitialData,
    selectContact,
    sendMessage,
    appendMessage,
    setTyping,
    markReadLocally,
  } = useAuthStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [detailsOpen, setDetailsOpen] = useState(true)
  const [mobileView, setMobileView] = useState('list') // 'list' or 'chat'
  
  const messagesEndRef = useRef(null)

  // Load initial store data
  useEffect(() => {
    fetchInitialData()
  }, [fetchInitialData])

  // Scroll to bottom of message list on updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const currentUserId = currentUser?.id

  // ── Connexion WebSocket temps reel (chat) ──
  const handleIncomingMessage = (msg) => {
    // Mappe le payload backend sur la forme attendue par MessageBubble
    const normalized = {
      id: msg.id,
      senderId: msg.senderId,
      receiverId: msg.receiverId,
      content: msg.content || msg.contenu || '',
      contenu: msg.contenu,
      timestamp: msg.timestamp || (msg.date ? new Date(msg.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''),
      date: msg.date,
      status: msg.status || 'sent',
    }
    appendMessage(normalized)
    // Recharge l'historique de la conversation active si ce message la concerne
    if (activeContactId && (msg.senderId === activeContactId || msg.receiverId === activeContactId)) {
      // Marquer comme lu si le message vient du contact actif (recu)
      if (msg.senderId === activeContactId) {
        wsSend({ type: 'chat.mark_read', contact_id: activeContactId })
        markReadLocally(activeContactId)
      }
    }
  }

  const handleStatus = (data) => {
    if (data.type === 'chat.status' && data.statut === 'read') {
      markReadLocally(data.contact_id)
    }
  }

  const handleTyping = (data) => {
    if (data.contact_id) setTyping(data.is_typing ? data.contact_id : null)
  }

  const { send: wsSend, wsConnected } = useChatWebSocket({
    onMessage: handleIncomingMessage,
    onStatus: handleStatus,
    onTyping: handleTyping,
    isAuthenticated,
  })

  // Get users who have an ACCEPTED invitation with the current user
  const chatContacts = users.filter((u) => {
    if (!currentUserId || u.id === currentUserId) return false;

    return invitations.some((inv) => {
      const isAccepted = inv.status === 'accepted' || inv.statut === 'acceptee';
      if (!isAccepted) return false;
      const sId = inv.senderId ?? inv.sender?.id ?? inv.sender;
      const rId = inv.receiverId ?? inv.receiver?.id ?? inv.receiver;
      return (String(sId) === String(currentUserId) && String(rId) === String(u.id)) ||
             (String(sId) === String(u.id) && String(rId) === String(currentUserId));
    });
  });

  // Filter contacts by sidebar search query
  const filteredContacts = chatContacts.filter((contact) => {
    const fullName = `${contact.prenom} ${contact.nom}`
    return fullName.toLowerCase().includes(searchQuery.toLowerCase())
  });

  // Find the selected active contact object
  const activeContact = users.find((u) => u.id === activeContactId);

  // Handle clicking a contact in the sidebar list
  const handleSelectContact = (contactId) => {
    selectContact(contactId);
    setMobileView('chat');
  };

  // Handle sending a message
  const handleSendMessage = (text) => {
    // Envoi temps reel via WebSocket (le consumer persiste + diffuse aux 2 interlocuteurs).
    const sent = wsSend({
      type: 'chat.send',
      destinataire_id: activeContactId,
      contenu: text,
    })
    if (!sent) {
      // Fallback REST si le WS n'est pas connecte
      sendMessage(text)
    }
  };

  // Helper to format messages preview
  const getContactLastMessage = (contactId) => {
    // Read from localStorage to retrieve correct preview even if not selected
    const allMsgs = JSON.parse(localStorage.getItem('edu_messages') || '[]');
    const contactMsgs = allMsgs.filter(
      m => (m.senderId === currentUserId && m.receiverId === contactId) ||
           (m.senderId === contactId && m.receiverId === currentUserId)
    );

    if (contactMsgs.length === 0) return { content: 'Aucun message', timestamp: '' };
    return contactMsgs[contactMsgs.length - 1];
  };

  return (
    <UserLayout>
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm h-[calc(100vh-140px)] min-h-[500px] flex overflow-hidden">
        
        {/* ── COLUMN 1: SIDEBAR ACTIVE DISCUSSIONS (Hidden on mobile when chat is active) ── */}
        <aside className={`w-full md:w-[320px] lg:w-[350px] border-r border-slate-100 flex flex-col flex-shrink-0 ${
          mobileView === 'chat' && activeContactId ? 'hidden md:flex' : 'flex'
        }`}>
          {/* Header search */}
          <div className="p-4 border-b border-slate-100">
            <h1 className="text-lg font-black text-slate-800 mb-3 flex items-center gap-2">
              💬 Discussions
            </h1>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
              <input
                type="text"
                placeholder="Rechercher une discussion..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-2 text-xs sm:text-sm text-slate-700 focus:outline-none focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/10 transition"
              />
            </div>
          </div>

          {/* Conversations list */}
          <div className="flex-1 overflow-y-auto p-2 scrollbar-thin">
            <ConversationList
              contacts={filteredContacts}
              activeContactId={activeContactId}
              onSelectContact={handleSelectContact}
              getLastMessage={getContactLastMessage}
            />
          </div>
        </aside>

        {/* ── COLUMN 2: MESSAGING CHAT WINDOW (Hidden on mobile if no thread is active) ── */}
        <section className={`flex-1 flex flex-col bg-slate-50/50 relative ${
          mobileView === 'list' && !activeContactId ? 'hidden md:flex' : 'flex'
        }`}>
          {activeContact ? (
            <>
              {/* Header */}
              <header className="bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between gap-3 flex-shrink-0 z-10 shadow-3xs">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Back button (Mobile only) */}
                  <button
                    onClick={() => setMobileView('list')}
                    className="md:hidden p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 text-xs"
                    aria-label="Retour aux discussions"
                  >
                    ◀
                  </button>
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0">
                    {activeContact.avatar}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-extrabold text-slate-800 text-sm sm:text-base leading-tight truncate">
                      {activeContact.prenom} {activeContact.nom}
                    </h2>
                    <p className="text-emerald-600 text-[10px] font-bold mt-0.5 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                      En ligne
                    </p>
                    {/* Indicateur connexion temps reel */}
                    <span className={`text-[9px] font-bold ${wsConnected ? "text-emerald-500" : "text-slate-400"}`}>{wsConnected ? "● temps reel" : "○ hors-ligne"}</span>
                  </div>
                </div>

                {/* Right controls */}
                <button
                  onClick={() => setDetailsOpen(!detailsOpen)}
                  className={`px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold hover:bg-slate-50 transition cursor-pointer flex-shrink-0 ${
                    detailsOpen ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-white text-slate-600'
                  }`}
                >
                  {detailsOpen ? 'Masquer détails' : 'Afficher détails'}
                </button>
              </header>

              {/* Message List */}
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 scrollbar-thin">
                {/* Initial timestamp banner */}
                <div className="flex justify-center my-2">
                  <span className="bg-slate-200/60 text-slate-600 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Début de la conversation
                  </span>
                </div>

                {messages.map((msg) => (
                  <MessageBubble
                    key={msg.id}
                    msg={msg}
                    isMe={msg.senderId === currentUserId}
                  />
                ))}

                {/* Indicateur "en train d'ecrire" (temps reel) */}
                {typingContact === activeContactId && (
                  <div className="flex items-center gap-2 text-slate-400 text-xs italic px-2">
                    <span className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </span>
                    ecrit...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input box */}
              <ChatInput onSendMessage={handleSendMessage} />
            </>
          ) : (
            // Empty State
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-4">
              <div className="w-16 h-16 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-3xl shadow-3xs">
                💬
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 text-base sm:text-lg">Votre messagerie privée</h3>
                <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-sm mx-auto leading-relaxed">
                  Sélectionnez un contact dans la liste à gauche ou accédez à vos invitations pour démarrer une conversation privée sécurisée.
                </p>
              </div>
              <Link
                to="/chat/invitations"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-6 py-2.5 rounded-xl transition shadow-md shadow-blue-500/10"
              >
                Gérer mes invitations
              </Link>
            </div>
          )}
        </section>

        {/* ── COLUMN 3: SELECTED USER DETAILS SIDEBAR ── */}
        {activeContact && detailsOpen && (
          <aside className="w-full md:w-[260px] lg:w-[300px] border-l border-slate-100 bg-white flex flex-col flex-shrink-0 absolute md:relative inset-y-0 right-0 z-20 shadow-lg md:shadow-none animate-slide-in">
            {/* Header mobile toggle */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <h3 className="font-extrabold text-slate-800 text-sm sm:text-base">Détails du profil</h3>
              <button 
                onClick={() => setDetailsOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
                aria-label="Fermer"
              >
                ✕
              </button>
            </div>

            {/* Profile body scroll */}
            <div className="flex-1 overflow-y-auto p-5 flex flex-col items-center text-center gap-5 scrollbar-thin">
              {/* Profile image big avatar */}
              <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${activeContact.avatarColor || 'from-blue-600 to-indigo-600'} flex items-center justify-center text-white font-bold text-2xl shadow-md border-4 border-slate-50`}>
                {activeContact.avatar || activeContact.prenom.charAt(0)}
              </div>

              {/* Name and role */}
              <div>
                <h4 className="font-extrabold text-slate-800 text-base leading-tight">
                  {activeContact.prenom} {activeContact.nom}
                </h4>
                <p className="text-blue-500 text-xs font-semibold mt-1 tracking-wide uppercase">
                  {activeContact.role}
                </p>
              </div>

              <hr className="w-full border-slate-100" />

              {/* Info grid */}
              <div className="w-full flex flex-col gap-4 text-left">
                {/* Institution */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Institution</span>
                  <span className="text-slate-700 text-xs sm:text-sm font-semibold">{activeContact.institution}</span>
                </div>
                {/* Domain */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Filière / Spécialité</span>
                  <span className="text-slate-700 text-xs sm:text-sm font-semibold">{activeContact.domain}</span>
                </div>
                {/* Location */}
                {activeContact.location && (
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Localisation</span>
                    <span className="text-slate-700 text-xs sm:text-sm font-semibold">📍 {activeContact.location}</span>
                  </div>
                )}
                {/* Email */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Adresse email</span>
                  <span className="text-slate-700 text-xs sm:text-sm truncate font-medium">{activeContact.email}</span>
                </div>
                {/* Phone */}
                {activeContact.telephone && (
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Téléphone</span>
                    <span className="text-slate-700 text-xs sm:text-sm font-medium">{activeContact.telephone}</span>
                  </div>
                )}
                {/* Bio */}
                {activeContact.bio && (
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">À propos</span>
                    <p className="text-slate-500 text-xs leading-relaxed italic">"{activeContact.bio}"</p>
                  </div>
                )}
              </div>

              <hr className="w-full border-slate-100 mt-2" />

              {/* Action buttons */}
              <div className="w-full flex flex-col gap-2">
                <button 
                  onClick={() => {
                    useAuthStore.setState({ activeContactId: null });
                    setDetailsOpen(false);
                  }}
                  className="w-full border border-slate-200 text-slate-700 font-bold text-xs py-2.5 rounded-xl hover:bg-slate-50 transition cursor-pointer"
                >
                  Fermer la discussion
                </button>
                <button 
                  onClick={() => alert(`Signalement envoyé pour ${activeContact.prenom} ${activeContact.nom}`)}
                  className="w-full border border-rose-200 text-rose-600 font-bold text-xs py-2.5 rounded-xl hover:bg-rose-50 transition cursor-pointer"
                >
                  Signaler ce profil
                </button>
              </div>
            </div>
          </aside>
        )}

      </div>
    </UserLayout>
  )
}
