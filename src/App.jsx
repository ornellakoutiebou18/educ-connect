import { Routes, Route } from 'react-router-dom'

// Pages publiques
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/auth/LoginPage'

// Étapes d'inscription
import Step1Role from './pages/register-steps/Step1Role'
import Step2Informations from './pages/register-steps/Step2Informations'
import Step3Verification from './pages/register-steps/Step3Verification'
import Step4Confirmation from './pages/register-steps/Step4Confirmation'

// Pages utilisateur (bachelier & étudiant)
import DashboardPage from './pages/user/DashboardPage'
import SchoolPubPage from './pages/user/SchoolPubPage'
import CommunityPage from './pages/user/CommunityPage'
import EventsPage from './pages/user/EventsPage'
import ChatPage from './pages/user/ChatPage'
import InvitationsPage from './pages/user/InvitationsPage'
import ProfilePage from './pages/user/ProfilePage'

// Pages admin
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminSchools from './pages/admin/AdminSchools'
import AdminEvents from './pages/admin/AdminEvents'
import AdminModeration from './pages/admin/AdminModeration'
import AdminStatistics from './pages/admin/AdminStatistics'

function App() {
  return (
    <Routes>
      {/* Pages publiques */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Étapes d'inscription */}
      <Route path="/register" element={<Step1Role />} />
      <Route path="/register/informations" element={<Step2Informations />} />
      <Route path="/register/verification" element={<Step3Verification />} />
      <Route path="/register/confirmation" element={<Step4Confirmation />} />

      {/* Pages utilisateur */}
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/school-pub" element={<SchoolPubPage />} />
      <Route path="/community" element={<CommunityPage />} />
      <Route path="/events" element={<EventsPage />} />
      <Route path="/chat" element={<ChatPage />} />
      <Route path="/invitations" element={<InvitationsPage />} />
      <Route path="/profile" element={<ProfilePage />} />

      {/* Pages admin */}
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/users" element={<AdminUsers />} />
      <Route path="/admin/schools" element={<AdminSchools />} />
      <Route path="/admin/events" element={<AdminEvents />} />
      <Route path="/admin/moderation" element={<AdminModeration />} />
      <Route path="/admin/statistics" element={<AdminStatistics />} />
    </Routes>
  )
}

export default App