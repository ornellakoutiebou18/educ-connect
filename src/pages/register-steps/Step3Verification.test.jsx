// Tests RTL de l'étape de vérification OTP : rendu 6 cases, code incomplet,
// validation réussie (redirection Step4), renvoi de code, encadré code dev.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import Step3Verification from './Step3Verification'
import { useAuthStore } from '../../store/authStore'

const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }))
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  Link: ({ to, children, ...props }) => <a href={to} {...props}>{children}</a>,
}))

const mocks = vi.hoisted(() => ({ verifyEmail: vi.fn(), resendCode: vi.fn() }))
vi.mock('../../services/api', () => ({ authApi: { verifyEmail: mocks.verifyEmail, resendCode: mocks.resendCode } }))

const resetStore = (extra = {}) =>
  useAuthStore.setState({
    currentUser: null,
    isAuthenticated: false,
    authLoading: false,
    authError: null,
    registrationData: { email: 'x@y.z' },
    devVerificationCode: null,
    ...extra,
  })

beforeEach(() => {
  resetStore()
  mockNavigate.mockClear()
  mocks.verifyEmail.mockReset()
  mocks.resendCode.mockReset()
})

const fillOtp = (value) => {
  const inputs = screen.getAllByRole('textbox')
  expect(inputs.length).toBe(6)
  String(value).split('').forEach((d, i) => fireEvent.change(inputs[i], { target: { value: d } }))
}

describe('Step3Verification', () => {
  it('rend 6 cases OTP et affiche le mail inscrit', () => {
    render(<Step3Verification />)
    expect(screen.getAllByRole('textbox').length).toBe(6)
    expect(screen.getByText(/x@y\.z/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Vérifiez votre boîte mail/i })).toBeInTheDocument()
  })

  it('code incomplet -> message erreur sans appel API', () => {
    render(<Step3Verification />)
    fillOtp('123')
    fireEvent.click(screen.getByRole('button', { name: 'Valider →' }))
    expect(screen.getByText(/Veuillez saisir le code complet à 6 chiffres/i)).toBeInTheDocument()
    expect(mocks.verifyEmail).not.toHaveBeenCalled()
  })

  it('code complet -> verifyEmail puis redirection Step4', async () => {
    mocks.verifyEmail.mockResolvedValueOnce({ user: { id: 1 } })
    render(<Step3Verification />)
    fillOtp('123456')
    fireEvent.click(screen.getByRole('button', { name: 'Valider →' }))

    await waitFor(() => expect(mocks.verifyEmail).toHaveBeenCalledWith('x@y.z', '123456'))
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/register/confirmation'))
  })

  it('mauvais code -> message erreur API', async () => {
    mocks.verifyEmail.mockRejectedValueOnce(new Error('Code incorrect ou expiré.'))
    render(<Step3Verification />)
    fillOtp('000000')
    fireEvent.click(screen.getByRole('button', { name: 'Valider →' }))

    expect(await screen.findByText(/Code incorrect ou expiré/i)).toBeInTheDocument()
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('bouton Renvoyer appelle resendCode et affiche le succès', async () => {
    mocks.resendCode.mockResolvedValueOnce({ detail: 'ok' })
    render(<Step3Verification />)
    fireEvent.click(screen.getByRole('button', { name: 'Renvoyer' }))

    await waitFor(() => expect(mocks.resendCode).toHaveBeenCalledWith('x@y.z'))
    expect(await screen.findByText(/Un nouveau code a été envoyé/i)).toBeInTheDocument()
  })

  it('affiche l encadré code dev quand devVerificationCode est présent', () => {
    resetStore({ devVerificationCode: '987654' })
    render(<Step3Verification />)
    expect(screen.getByText(/987654/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Remplir automatiquement/i })).toBeInTheDocument()
  })
})
