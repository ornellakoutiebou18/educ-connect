import { useEffect, useState } from 'react'
import UserLayout from '../../layouts/UserLayout'
import { useAuthStore } from '../../store/authStore'
import { Link } from 'react-router-dom'

export default function InvitationsPage() {
  const {
    user,
    users,
    invitations,
    loading,
    fetchInitialData,
    acceptInvitation,
    declineInvitation
  } = useAuthStore()

  const [activeTab, setActiveTab] = useState('received') // 'received' or 'sent'
  const [searchQuery, setSearchQuery] = useState('')

  // Load initial store data
  useEffect(() => {
    fetchInitialData()
  }, [fetchInitialData])

  // Get current user id
  const currentUserId = user?.id || 'user_alima'

  // Filter invitations by tab and search query
  const filteredInvitations = invitations.filter((inv) => {
    const isReceived = inv.receiverId === currentUserId
    const isSent = inv.senderId === currentUserId
    
    // Check tab active match
    if (activeTab === 'received' && !isReceived) return false
    if (activeTab === 'sent' && !isSent) return false

    // If sent, we want to resolve the recipient details
    let matchName = ''
    if (isReceived) {
      matchName = inv.senderName || ''
    } else {
      // Find the user details of the recipient
      const recipient = users.find(u => u.id === inv.receiverId)
      matchName = recipient ? recipient.name : 'Utilisateur'
    }

    return (
      matchName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.message.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // Count pending received invitations
  const pendingReceivedCount = invitations.filter(
    (inv) => inv.receiverId === currentUserId && inv.status === 'pending'
  ).length

  return (
    <UserLayout>
      <div className="flex flex-col gap-5">
        {/* Page Title & Breadcrumbs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/60 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 flex items-center gap-2">
              ✉️ Gestion des invitations
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
              Gérez vos demandes de contacts pour échanger en privé
            </p>
          </div>
          {pendingReceivedCount > 0 && (
            <span className="self-start sm:self-center bg-blue-100/80 text-blue-700 text-xs font-bold px-3 py-1 rounded-full border border-blue-200 animate-pulse">
              {pendingReceivedCount} en attente
            </span>
          )}
        </div>

        {/* Filters and Tabs */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-2xs flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
          {/* Tab Selection */}
          <div className="flex bg-slate-100 p-1.5 rounded-xl self-start">
            <button
              onClick={() => setActiveTab('received')}
              className={`px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-semibold transition duration-200 whitespace-nowrap ${
                activeTab === 'received'
                  ? 'bg-white text-blue-600 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Reçues {pendingReceivedCount > 0 && `(${pendingReceivedCount})`}
            </button>
            <button
              onClick={() => setActiveTab('sent')}
              className={`px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-semibold transition duration-200 whitespace-nowrap ${
                activeTab === 'sent'
                  ? 'bg-white text-blue-600 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Envoyées
            </button>
          </div>

          {/* Search bar inside the page */}
          <div className="relative flex-1 max-w-md">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            <input
              type="text"
              placeholder="Rechercher par nom ou message..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs sm:text-sm text-slate-700 focus:outline-none focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/10 transition duration-200"
            />
          </div>
        </div>

        {/* Invitations Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400 text-xs sm:text-sm">Chargement des invitations...</p>
          </div>
        ) : filteredInvitations.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-slate-100 shadow-2xs text-center flex flex-col items-center gap-4 max-w-lg mx-auto w-full">
            <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-3xl">
              ✉️
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-base sm:text-lg">Aucune invitation trouvée</h3>
              <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-sm mx-auto leading-relaxed">
                {searchQuery 
                  ? "Aucun résultat ne correspond à votre recherche. Essayez d'autres mots-clés."
                  : activeTab === 'received' 
                    ? "Vous n'avez pas de demandes de contact en attente pour le moment." 
                    : "Vous n'avez envoyé aucune invitation. Recherchez des membres dans l'espace communautés pour entrer en contact !"}
              </p>
            </div>
            {!searchQuery && activeTab === 'sent' && (
              <Link
                to="/community"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-6 py-2.5 rounded-xl transition duration-150 shadow-md shadow-blue-500/10"
              >
                Aller à la communauté
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredInvitations.map((inv) => {
              const isReceived = activeTab === 'received';
              let displayUser = null;

              if (isReceived) {
                // For received, we display the sender details
                displayUser = {
                  id: inv.senderId,
                  name: inv.senderName,
                  role: inv.senderRole,
                  avatar: inv.senderAvatar,
                  // Retrieve institution/location details if possible
                  ...users.find(u => u.id === inv.senderId)
                };
              } else {
                // For sent, we display the receiver details
                const recipient = users.find(u => u.id === inv.receiverId);
                displayUser = {
                  id: inv.receiverId,
                  name: recipient?.name || 'Étudiant',
                  role: recipient?.role || 'Étudiant',
                  avatar: recipient?.avatar || 'E',
                  ...recipient
                };
              }

              return (
                <div
                  key={inv.id}
                  className={`bg-white rounded-3xl p-5 border shadow-3xs flex flex-col gap-4 hover:shadow-2xs transition-shadow duration-200 ${
                    inv.status === 'pending'
                      ? 'border-blue-100 bg-blue-50/15'
                      : inv.status === 'accepted'
                      ? 'border-green-100 bg-green-50/10'
                      : 'border-slate-100'
                  }`}
                >
                  {/* Top user profile header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {/* Avatar initials badge */}
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm flex-shrink-0">
                        {displayUser.avatar}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-slate-800 text-sm sm:text-base leading-snug truncate">
                          {displayUser.name}
                        </h3>
                        <p className="text-blue-500 text-[10px] font-bold mt-0.5 tracking-wide uppercase">
                          {displayUser.role}
                        </p>
                      </div>
                    </div>

                    {/* Status badges */}
                    <div className="flex-shrink-0">
                      {inv.status === 'pending' && (
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-amber-200">
                          En attente
                        </span>
                      )}
                      {inv.status === 'accepted' && (
                        <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-green-200">
                          Acceptée
                        </span>
                      )}
                      {inv.status === 'declined' && (
                        <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-rose-200">
                          Refusée
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Institution Details */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-400 text-xs bg-slate-50 rounded-xl px-3.5 py-2 border border-slate-100/50">
                    <span className="flex items-center gap-1 font-medium text-slate-500">
                      🏫 {displayUser.institution || 'Non spécifié'}
                    </span>
                    {displayUser.location && (
                      <span className="flex items-center gap-1 font-medium text-slate-500">
                        📍 {displayUser.location}
                      </span>
                    )}
                  </div>

                  {/* Invitation message */}
                  <div className="bg-slate-50/70 rounded-2xl p-4 border border-slate-100/80">
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed italic">
                      "{inv.message}"
                    </p>
                    <p className="text-[10px] text-slate-400 mt-2 text-right">
                      {inv.date}
                    </p>
                  </div>

                  {/* Interactive Button Actions */}
                  {isReceived && inv.status === 'pending' ? (
                    <div className="flex gap-2 sm:gap-3 mt-1">
                      <button
                        onClick={() => declineInvitation(inv.id)}
                        className="flex-1 border border-rose-200 hover:border-rose-300 text-rose-600 font-bold text-xs sm:text-sm py-2.5 rounded-xl hover:bg-rose-50 transition cursor-pointer"
                      >
                        Décliner
                      </button>
                      <button
                        onClick={() => acceptInvitation(inv.id)}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm py-2.5 rounded-xl shadow-md shadow-blue-500/10 transition cursor-pointer"
                      >
                        Accepter
                      </button>
                    </div>
                  ) : inv.status === 'accepted' ? (
                    <div className="mt-1 flex items-center justify-between">
                      <p className="text-slate-400 text-xs">
                        Vous êtes maintenant connectés.
                      </p>
                      <Link
                        to="/chat"
                        onClick={() => useAuthStore.getState().selectContact(displayUser.id)}
                        className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs sm:text-sm px-5 py-2 rounded-xl transition shadow-md shadow-green-500/10 flex items-center gap-1.5"
                      >
                        💬 Discuter
                      </Link>
                    </div>
                  ) : (
                    <div className="mt-1">
                      <p className="text-slate-400 text-xs">
                        {inv.status === 'declined'
                          ? "L'invitation a été déclinée."
                          : "En attente d'une réponse de votre correspondant."}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </UserLayout>
  )
}