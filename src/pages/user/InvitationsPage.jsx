// ── src/pages/user/InvitationsPage.jsx ────────────────────────────────────────
import { useEffect, useState } from 'react'
import UserLayout from '../../layouts/UserLayout'
import { useAuthStore } from '../../store/authStore'
import { Link } from 'react-router-dom'
import InvitationCard from '../../components/chat/InvitationCard'

export default function InvitationsPage() {
  const {
    user,
    users,
    invitations,
    loading,
    fetchInitialData,
    acceptInvitation,
    declineInvitation,
    selectContact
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
      matchName = recipient ? `${recipient.prenom} ${recipient.nom}` : 'Utilisateur'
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
            <h1 className="text-xl sm:text-2xl font-black text-slate-800 flex items-center gap-2">
              ✉️ Gestion des invitations
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Gérez vos demandes de contacts pour échanger en privé
            </p>
          </div>
          {pendingReceivedCount > 0 && (
            <span className="self-start sm:self-center bg-blue-50 text-blue-600 text-xs font-bold px-3 py-1 rounded-full border border-blue-100 animate-pulse">
              {pendingReceivedCount} en attente
            </span>
          )}
        </div>

        {/* Filters and Tabs */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
          {/* Tab Selection */}
          <div className="flex bg-slate-100 p-1.5 rounded-xl self-start">
            <button
              onClick={() => setActiveTab('received')}
              className={`px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-semibold transition duration-200 whitespace-nowrap ${
                activeTab === 'received'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Reçues {pendingReceivedCount > 0 && `(${pendingReceivedCount})`}
            </button>
            <button
              onClick={() => setActiveTab('sent')}
              className={`px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-semibold transition duration-200 whitespace-nowrap ${
                activeTab === 'sent'
                  ? 'bg-white text-blue-600 shadow-sm'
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
          <div className="bg-white rounded-3xl p-12 border border-slate-100 shadow-sm text-center flex flex-col items-center gap-4 max-w-lg mx-auto w-full">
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
                const sender = users.find(u => u.id === inv.senderId)
                displayUser = {
                  id: inv.senderId,
                  name: inv.senderName || (sender ? `${sender.prenom} ${sender.nom}` : 'Étudiant'),
                  role: inv.senderRole,
                  avatar: inv.senderAvatar,
                  ...sender
                };
              } else {
                // For sent, we display the receiver details
                const recipient = users.find(u => u.id === inv.receiverId);
                displayUser = {
                  id: inv.receiverId,
                  name: recipient ? `${recipient.prenom} ${recipient.nom}` : 'Étudiant',
                  role: recipient?.role || 'Étudiant',
                  avatar: recipient?.avatar || 'E',
                  ...recipient
                };
              }

              return (
                <InvitationCard
                  key={inv.id}
                  invitation={inv}
                  isReceived={isReceived}
                  displayUser={displayUser}
                  onAccept={acceptInvitation}
                  onDecline={declineInvitation}
                  onChat={selectContact}
                />
              );
            })}
          </div>
        )}
      </div>
    </UserLayout>
  )
}