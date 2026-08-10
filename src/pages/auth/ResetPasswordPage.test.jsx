// Tests RTL de ResetPasswordPage : lien invalide sans token, validation longueur,
// mots de passe différents, réussite et écran de confirmation.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ResetPasswordPage from './ResetPasswordPage'

const mocks = vi.hoisted(() => ({ resetPassword: vi.fn() }))
vi.mock('../../services/api', () => ({ authApi: { resetPassword: mocks.resetPassword } }))

const renderWith = (token) => {
  const initial = token === null || token === undefined ? '/reset' : `/reset?token=${encodeURIComponent(token)}`
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <ResetPasswordPage />
    </MemoryRouter>
  )
}

beforeEach(() => mocks.resetPassword.mockReset())

describe('ResetPasswordPage', () => {
  it('sans token -> page "Lien invalide" + lien forgot', () => {
    renderWith(null)
    expect(screen.getByRole('heading', { name: /Lien invalide/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Demander un nouveau lien/i })).toHaveAttribute('href', '/forgot-password')
  })

  it('mot de passe trop court -> erreur sans appel API', async () => {
    renderWith('abc')
    fireEvent.change(screen.getByLabelText(/Nouveau mot de passe/i), { target: { value: 'short' } })
    fireEvent.change(screen.getByLabelText(/Confirmer le mot de passe/i), { target: { value: 'short' } })
    fireEvent.click(screen.getByRole('button', { name: /Réinitialiser le mot de passe/i }))

    expect(await screen.findByText(/au moins 8 caractères/i)).toBeInTheDocument()
    expect(mocks.resetPassword).not.toHaveBeenCalled()
  })

  it('mots de passe différents -> erreur', async () => {
    renderWith('abc')
    fireEvent.change(screen.getByLabelText(/Nouveau mot de passe/i), { target: { value: 'longpass1' } })
    fireEvent.change(screen.getByLabelText(/Confirmer le mot de passe/i), { target: { value: 'otherpass2' } })
    fireEvent.click(screen.getByRole('button', { name: /Réinitialiser le mot de passe/i }))

    expect(await screen.findByText(/ne correspondent pas/i)).toBeInTheDocument()
  })

  it('réussite -> écran de succès + lien login', async () => {
    mocks.resetPassword.mockResolvedValueOnce({})
    renderWith('abc')
    fireEvent.change(screen.getByLabelText(/Nouveau mot de passe/i), { target: { value: 'longpass1' } })
    fireEvent.change(screen.getByLabelText(/Confirmer le mot de passe/i), { target: { value: 'longpass1' } })
    fireEvent.click(screen.getByRole('button', { name: /Réinitialiser le mot de passe/i }))

    await waitFor(() => expect(mocks.resetPassword).toHaveBeenCalledWith('abc', 'longpass1', 'longpass1'))
    expect(await screen.findByRole('heading', { name: /Mot de passe réinitialisé/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Se connecter/i })).toHaveAttribute('href', '/login')
  })
})
