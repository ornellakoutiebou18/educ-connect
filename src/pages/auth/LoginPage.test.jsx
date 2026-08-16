// Tests RTL de LoginPage : rendu, soumission réussie (redirection), gestion d'erreur.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginPage from './LoginPage'
import { useAuthStore } from '../../store/authStore'

const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }))
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => ({ state: null }),
  Link: ({ to, children, ...props }) => <a href={to} {...props}>{children}</a>,
}))

const mocks = vi.hoisted(() => ({ loginWithCredentials: vi.fn() }))
vi.mock('../../services/api', () => ({ authApi: { loginWithCredentials: mocks.loginWithCredentials } }))

const resetStore = () =>
  useAuthStore.setState({
    currentUser: null,
    isAuthenticated: false,
    authLoading: false,
    authError: null,
    registrationData: {},
    devVerificationCode: null,
  })

beforeEach(() => {
  resetStore()
  mockNavigate.mockClear()
  mocks.loginWithCredentials.mockReset()
})

describe('LoginPage', () => {
  it('affiche le titre et le lien "Mot de passe oublié"', () => {
    render(<LoginPage />)
    expect(screen.getByRole('heading', { name: /Connexion/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Mot de passe oublié/i })).toHaveAttribute('href', '/forgot-password')
  })

  it('soumet et redirige selon le rôle après connexion réussie', async () => {
    const user = userEvent.setup()
    mocks.loginWithCredentials.mockResolvedValueOnce({ user: { id: 1, email: 'a@b.c', role: 'etudiant' } })
    render(<LoginPage />)
    await user.type(screen.getByLabelText(/Adresse Email/i), 'a@b.c')
    await user.type(screen.getByLabelText(/Mot de passe/i), 'secret123')
    await user.click(screen.getByRole('button', { name: /Se connecter/i }))

    await waitFor(() => expect(mocks.loginWithCredentials).toHaveBeenCalledWith('a@b.c', 'secret123'))
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true }))
    expect(useAuthStore.getState().isAuthenticated).toBe(true)
  })

  it('affiche une erreur si la connexion échoue', async () => {
    const user = userEvent.setup()
    mocks.loginWithCredentials.mockRejectedValueOnce({ response: { data: { detail: 'Identifiants invalides.' } } })
    render(<LoginPage />)
    await user.type(screen.getByLabelText(/Adresse Email/i), 'a@b.c')
    await user.type(screen.getByLabelText(/Mot de passe/i), 'wrong')
    await user.click(screen.getByRole('button', { name: /Se connecter/i }))

    expect(await screen.findByText(/Identifiants invalides/i)).toBeInTheDocument()
    expect(mockNavigate).not.toHaveBeenCalled()
  })
})
