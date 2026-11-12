// ── src/App.jsx ───────────────────────────────────────────────────────────────
import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { ROUTES, ROLES } from './constants/routes'
import ProtectedRoute from './components/ProtectedRoute'
import UpdateNotifier from './components/UpdateNotifier'

// Pages publiques
import LandingPage        from './pages/LandingPage'
import LoginPage          from './pages/auth/LoginPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage  from './pages/auth/ResetPasswordPage'

// Étapes d'inscription
import Step1Role        from './pages/register-steps/Step1Role'
import Step2Informations from './pages/register-steps/Step2Informations'
import Step3Verification from './pages/register-steps/Step3Verification'
import Step4Confirmation from './pages/register-steps/Step4Confirmation'

// Pages utilisateur
import DashboardPage       from './pages/user/DashboardPage'
import SchoolPubPage       from './pages/user/SchoolPubPage'
import SchoolPubDetailPage from './pages/user/SchoolPubDetailPage'
import CommunityPage       from './pages/user/CommunityPage'
import EventsPage          from './pages/user/EventsPage'
import EventDetailPage     from './pages/user/EventDetailPage'
import ChatPage            from './pages/user/ChatPage'
import InvitationsPage     from './pages/user/InvitationsPage'
import ProfilePage         from './pages/user/ProfilePage'
import ProfileEditPage     from './pages/user/ProfileEditPage'
import NotificationsPage   from './pages/user/NotificationsPage'

// Pages admin
import AdminDashboard  from './pages/admin/AdminDashboard'
import AdminUsers      from './pages/admin/AdminUsers'
import AdminSchools    from './pages/admin/AdminSchools'
import AdminEvents     from './pages/admin/AdminEvents'
import AdminModeration from './pages/admin/AdminModeration'
import AdminStatistics from './pages/admin/AdminStatistics'

function App() {
  const checkAuth = useAuthStore(s => s.checkAuth)

  // Vérifier l'auth au démarrage (token dans localStorage)
  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  return (
    <>
      <UpdateNotifier />
      <Routes>
      {/* ── Pages publiques ── */}
      <Route path={ROUTES.HOME}   element={<LandingPage />} />
      <Route path={ROUTES.LOGIN}  element={<LoginPage />} />
      <Route path={ROUTES.FORGOT} element={<ForgotPasswordPage />} />
      <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />

      {/* ── Inscription ── */}
      <Route path={ROUTES.REGISTER}              element={<Step1Role />} />
      <Route path={ROUTES.REGISTER_INFORMATIONS} element={<Step2Informations />} />
      <Route path={ROUTES.REGISTER_VERIFICATION} element={<Step3Verification />} />
      <Route path={ROUTES.REGISTER_CONFIRMATION} element={<Step4Confirmation />} />

      {/* ── Pages utilisateur protégées ── */}
      <Route path={ROUTES.DASHBOARD} element={
        <ProtectedRoute requiredRole={[ROLES.BACHELIER, ROLES.ETUDIANT]}>
          <DashboardPage />
        </ProtectedRoute>
      } />

      <Route path={ROUTES.SCHOOL_PUB} element={<SchoolPubPage />} />
      <Route path="/school-pub/:id" element={<SchoolPubDetailPage />} />

      <Route path={ROUTES.COMMUNITY_BACHELIERS} element={
        <ProtectedRoute requiredRole={[ROLES.BACHELIER, ROLES.ETUDIANT]}>
          <CommunityPage type="bachelier" />
        </ProtectedRoute>
      } />
      <Route path={ROUTES.COMMUNITY_ETUDIANTS} element={
        <ProtectedRoute requiredRole={[ROLES.ETUDIANT]}>
          <CommunityPage type="etudiant" />
        </ProtectedRoute>
      } />
      {/* Redirection /community → bacheliers par défaut */}
      <Route path="/community" element={<Navigate to={ROUTES.COMMUNITY_BACHELIERS} replace />} />

      <Route path={ROUTES.EVENTS} element={
        <ProtectedRoute>
          <EventsPage />
        </ProtectedRoute>
      } />
      <Route path="/events/:id" element={
        <ProtectedRoute>
          <EventDetailPage />
        </ProtectedRoute>
      } />

      <Route path={ROUTES.CHAT} element={
        <ProtectedRoute>
          <ChatPage />
        </ProtectedRoute>
      } />
      <Route path="/chat/:conversationId" element={
        <ProtectedRoute>
          <ChatPage />
        </ProtectedRoute>
      } />
      <Route path={ROUTES.CHAT_INVITATIONS} element={
        <ProtectedRoute>
          <InvitationsPage />
        </ProtectedRoute>
      } />
      {/* Legacy route */}
      <Route path="/invitations" element={<Navigate to={ROUTES.CHAT_INVITATIONS} replace />} />

      <Route path={ROUTES.PROFILE} element={
        <ProtectedRoute>
          <ProfilePage />
        </ProtectedRoute>
      } />
      <Route path={ROUTES.PROFILE_EDIT} element={
        <ProtectedRoute>
          <ProfileEditPage />
        </ProtectedRoute>
      } />

      <Route path={ROUTES.NOTIFICATIONS} element={
        <ProtectedRoute>
          <NotificationsPage />
        </ProtectedRoute>
      } />

      {/* ── Pages admin protégées ── */}
      <Route path={ROUTES.ADMIN} element={
        <ProtectedRoute requiredRole={ROLES.ADMIN}>
          <AdminDashboard />
        </ProtectedRoute>
      } />
      <Route path={ROUTES.ADMIN_USERS} element={
        <ProtectedRoute requiredRole={ROLES.ADMIN}>
          <AdminUsers />
        </ProtectedRoute>
      } />
      <Route path={ROUTES.ADMIN_SCHOOLS} element={
        <ProtectedRoute requiredRole={ROLES.ADMIN}>
          <AdminSchools />
        </ProtectedRoute>
      } />
      <Route path={ROUTES.ADMIN_EVENTS} element={
        <ProtectedRoute requiredRole={ROLES.ADMIN}>
          <AdminEvents />
        </ProtectedRoute>
      } />
      <Route path={ROUTES.ADMIN_MODERATION} element={
        <ProtectedRoute requiredRole={ROLES.ADMIN}>
          <AdminModeration />
        </ProtectedRoute>
      } />
      <Route path={ROUTES.ADMIN_STATISTICS} element={
        <ProtectedRoute requiredRole={ROLES.ADMIN}>
          <AdminStatistics />
        </ProtectedRoute>
      } />

      {/* 404 → Landing */}
      <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
    </Routes>
    </>
  )
}

export default App
