import { useEffect, useState, useRef } from 'react'
import UserLayout from '../../layouts/UserLayout'
import { useAuthStore } from '../../store/authStore'
import { Link } from 'react-router-dom'

export default function ChatPage() {
  const {
    user,
    users,
    invitations,
    messages,
    activeContactId,
    loading,
    fetchInitialData,
    selectContact,
    sendMessage
  } = useAuthStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [inputText, setInputText] = useState('')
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

  const currentUserId = user?.id || 'user_alima'

  // Get users who have an ACCEPTED invitation with the current user
  const chatContacts = users.filter((u) => {
    if (u.id === currentUserId) return false;

    // Check if there is an accepted invitation between Alima and this user
    return invitations.some(
      (inv) =>
        inv.status === 'accepted' &&
        ((inv.senderId === currentUserId && inv.receiverId === u.id) ||
         (inv.senderId === u.id && inv.receiverId === currentUserId))
    );
  });

  // Filter contacts by sidebar search query
  const filteredContacts = chatContacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Find the selected active contact object
  const activeContact = users.find((u) => u.id === activeContactId);

  // Handle clicking a contact in the sidebar list
  const handleSelectContact = (contactId) => {
    selectContact(contactId);
    setMobileView('chat');
  };

  // Handle sending a message
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    sendMessage(inputText.trim());
    setInputText('');
  };

  // Helper to format messages preview
  const getContactLastMessage = (contactId) => {
    const thread = messages.length > 0 && activeContactId === contactId
      ? messages 
      : []; // Fallback if not active thread, but we can query localStorage in simple way
    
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
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xs h-[calc(100vh-140px)] min-h-[500px] flex overflow-hidden">
        
        {/* ── COLUMN 1: SIDEBAR ACTIVE DISCUSSIONS (Hidden on mobile when chat is active) ── */}
        <aside className={`w-full md:w-[320px] lg:w-[350px] border-r border-slate-100 flex flex-col flex-shrink-0 ${
          mobileView === 'chat' && activeContactId ? 'hidden md:flex' : 'flex'
        }`}>
          {/* Header search */}
          <div className="p-4 border-b border-slate-100">
            <h1 className="text-lg font-extrabold text-slate-800 mb-3 flex items-center gap-2">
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
          <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1.5 scrollbar-thin">
            {filteredContacts.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-12 px-4 gap-3">
                <span className="text-2xl">📪</span>
                <div>
                  <p className="text-slate-700 font-bold text-xs">Aucune discussion active</p>
                  <p className="text-slate-400 text-[10px] mt-1 max-w-[200px] leading-relaxed">
                    Les discussions s'ouvrent dès que vous acceptez une invitation de contact.
                  </p>
                </div>
                <Link
                  to="/invitations"
                  className="mt-2 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold px-3 py-1.5 rounded-lg transition"
                >
                  Voir les invitations
                </Link>
              </div>
            ) : (
              filteredContacts.map((contact) => {
                const isActive = activeContactId === contact.id;
                const lastMsg = getContactLastMessage(contact.id);
                
                return (
                  <button
                    key={contact.id}
                    onClick={() => handleSelectContact(contact.id)}
                    className={`w-full flex items-start gap-3 p-3 rounded-2xl transition duration-150 text-left ${
                      isActive 
                        ? 'bg-blue-50/70 border border-blue-100/50' 
                        : 'hover:bg-slate-50 border border-transparent'
                    }`}
                  >
                    {/* Avatar */}
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm flex-shrink-0">
                      {contact.avatar}
                    </div>

                    {/* Content Preview */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-slate-800 text-xs sm:text-sm truncate">
                          {contact.name}
                        </p>
                        {lastMsg.timestamp && (
                          <span className="text-[10px] text-slate-400 font-medium">
                            {lastMsg.timestamp}
                          </span>
                        )}
                      </div>
                      <p className="text-blue-500 text-[10px] font-semibold truncate mt-0.5 uppercase tracking-wide">
                        {contact.role}
                      </p>
                      <p className="text-slate-400 text-[11px] sm:text-xs truncate mt-1 leading-none">
                        {lastMsg.content}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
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
                    className="md:hidden p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100"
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
                      {activeContact.name}
                    </h2>
                    <p className="text-emerald-600 text-[10px] font-bold mt-0.5 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                      En ligne
                    </p>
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

                {messages.map((msg) => {
                  const isMe = msg.senderId === currentUserId;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col gap-1 max-w-[80%] md:max-w-[70%] ${
                        isMe ? 'self-end items-end' : 'self-start items-start'
                      }`}
                    >
                      {/* Bubble content */}
                      <div className={`p-3.5 rounded-2xl text-xs sm:text-sm shadow-3xs leading-relaxed ${
                        isMe 
                          ? 'bg-blue-600 text-white rounded-br-none' 
                          : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none'
                      }`}>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                      
                      {/* Meta information */}
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 px-1">
                        <span>{msg.timestamp}</span>
                        {isMe && (
                          <span 
                            title={msg.status === 'read' ? 'Lu par le destinataire' : 'Envoyé'} 
                            className="font-bold cursor-help"
                          >
                            {msg.status === 'read' ? '✓✓' : '✓'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input box */}
              <form 
                onSubmit={handleSendMessage}
                className="bg-white border-t border-slate-100 p-3 flex gap-2 items-center flex-shrink-0 z-10"
              >
                {/* Paperclip attachment button */}
                <button
                  type="button"
                  className="w-9 h-9 rounded-xl border border-slate-200/80 hover:bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-600 transition flex-shrink-0"
                  aria-label="Ajouter une pièce jointe"
                  onClick={() => alert("Simulateur d'upload : Sélectionnez un fichier (Images, PDF)")}
                >
                  📎
                </button>

                {/* Input Text */}
                <input
                  type="text"
                  placeholder="Écrivez votre message..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/10 transition"
                />

                {/* Emojis selector */}
                <button
                  type="button"
                  className="w-9 h-9 rounded-xl border border-slate-200/80 hover:bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-600 transition flex-shrink-0"
                  aria-label="Ajouter un émoji"
                  onClick={() => setInputText(prev => prev + " 😊")}
                >
                  😊
                </button>

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-white transition flex-shrink-0 font-bold ${
                    inputText.trim() 
                      ? 'bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/10' 
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                  aria-label="Envoyer le message"
                >
                  ➔
                </button>
              </form>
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
                to="/invitations"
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
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-2xl shadow-md border-4 border-slate-50">
                {activeContact.avatar}
              </div>

              {/* Name and role */}
              <div>
                <h4 className="font-extrabold text-slate-800 text-base leading-tight">
                  {activeContact.name}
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
                  onClick={() => alert(`Signalement envoyé pour ${activeContact.name}`)}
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