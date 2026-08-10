// Tests unitaires du store Zustand (authentification) avec authApi mocké.
// On mocke '../services/api' pour isoler la logique du store (pas d'appel réseau).

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useAuthStore } from './authStore'

const mocks = vi.hoisted(() => ({
  authApi: {
    login: vi.fn(),
    loginWithCredentials: vi.fn(),
    register: vi.fn(),
    verifyEmail: vi.fn(),
    resendCode: vi.fn(),
    logout: vi.fn(),
    getCurrentUser: vi.fn(),
  },
  chatApi: {
    getCurrentUser: vi.fn().mockResolvedValue({}),
    getUsers: vi.fn().mockResolvedValue([]),
    getInvitations: vi.fn().mockResolvedValue([]),
    getMessages: vi.fn().mockResolvedValue([]),
  },
}))

vi.mock('../services/api', () => ({
  authApi: mocks.authApi,
  chatApi: mocks.chatApi,
}))

const resetState = () =>
  useAuthStore.setState({
    currentUser: null,
    isAuthenticated: false,
    authLoading: false,
    authError: null,
    registrationData: {},
    devVerificationCode: null,
    users: [],
    invitations: [],
    messages: [],
    activeContactId: null,
    loading: false,
    error: null,
  })

beforeEach(() => {
  resetState()
  Object.values(mocks.authApi).forEach((m) => m.mockReset())
})

describe('authStore — register', () => {
  it("crée le compte, stocke le code dev et ne connecte pas", async () => {
    mocks.authApi.register.mockResolvedValueOnce({
      user: { id: 1, email: 'a@b.c' },
      dev_verification_code: '123456',
    })

    const result = await useAuthStore.getState().register({ email: 'a@b.c', password: 'p' })

    expect(mocks.authApi.register).toHaveBeenCalledWith({ email: 'a@b.c', password: 'p' })
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().currentUser).toBeNull()
    expect(useAuthStore.getState().devVerificationCode).toBe('123456')
    expect(result.user.id).toBe(1)
  })

  it('sans code dev, devVerificationCode reste null', async () => {
    mocks.authApi.register.mockResolvedValueOnce({ user: { id: 2 } })
    await useAuthStore.getState().register({ email: 'x@y.z' })
    expect(useAuthStore.getState().devVerificationCode).toBeNull()
  })

  it("en cas d'erreur, pose authError et relance", async () => {
    mocks.authApi.register.mockRejectedValueOnce({ response: { data: { email: ['Déjà utilisé.'] } } })
    await expect(useAuthStore.getState().register({ email: 'dup' })).rejects.toThrow(/Email/)
    expect(useAuthStore.getState().authError).toMatch(/Email/)
    expect(useAuthStore.getState().authLoading).toBe(false)
  })
})

describe('authStore — verifyEmail', () => {
  it('connecte après vérification et nettoie le code dev', async () => {
    useAuthStore.setState({ registrationData: { email: 'x@y.z' }, devVerificationCode: '999999' })
    mocks.authApi.verifyEmail.mockResolvedValueOnce({
      user: { id: 2, email: 'x@y.z' },
      token: 't',
      refresh: 'r',
    })

    await useAuthStore.getState().verifyEmail('123456')

    expect(mocks.authApi.verifyEmail).toHaveBeenCalledWith('x@y.z', '123456')
    expect(useAuthStore.getState().isAuthenticated).toBe(true)
    expect(useAuthStore.getState().currentUser.id).toBe(2)
    expect(useAuthStore.getState().devVerificationCode).toBeNull()
  })

  it('mauvais code -> authError et pas connecté', async () => {
    useAuthStore.setState({ registrationData: { email: 'x@y.z' } })
    mocks.authApi.verifyEmail.mockRejectedValueOnce({ response: { data: { detail: 'Code invalide.' } } })
    await expect(useAuthStore.getState().verifyEmail('000000')).rejects.toThrow('Code invalide.')
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().authError).toBe('Code invalide.')
  })
})

describe('authStore — loginWithCredentials', () => {
  it('connecte avec email/password', async () => {
    mocks.authApi.loginWithCredentials.mockResolvedValueOnce({ user: { id: 1, role: 'etudiant' } })
    await useAuthStore.getState().loginWithCredentials('a@b.c', 'secret')
    expect(mocks.authApi.loginWithCredentials).toHaveBeenCalledWith('a@b.c', 'secret')
    expect(useAuthStore.getState().isAuthenticated).toBe(true)
    expect(useAuthStore.getState().currentUser.role).toBe('etudiant')
  })

  it('échec -> authError + relance', async () => {
    mocks.authApi.loginWithCredentials.mockRejectedValueOnce({
      response: { data: { detail: 'Identifiants invalides.' } },
    })
    await expect(useAuthStore.getState().loginWithCredentials('a@b.c', 'bad')).rejects.toThrow('Identifiants invalides.')
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().authError).toBe('Identifiants invalides.')
  })
})

describe('authStore — logout', () => {
  it("réinitialise l'état auth et chat", async () => {
    useAuthStore.setState({
      isAuthenticated: true,
      currentUser: { id: 1 },
      messages: [{ id: 'm' }],
      activeContactId: 'c1',
      devVerificationCode: '111111',
    })
    mocks.authApi.logout.mockResolvedValueOnce({})
    await useAuthStore.getState().logout()
    expect(mocks.authApi.logout).toHaveBeenCalled()
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().currentUser).toBeNull()
    expect(useAuthStore.getState().messages).toEqual([])
    expect(useAuthStore.getState().activeContactId).toBeNull()
    expect(useAuthStore.getState().devVerificationCode).toBeNull()
  })
})

describe('authStore — resendCode', () => {
  it('renvoie un code et stocke le code dev', async () => {
    mocks.authApi.resendCode.mockResolvedValueOnce({ detail: 'ok', dev_verification_code: '654321' })
    const result = await useAuthStore.getState().resendCode('x@y.z')
    expect(mocks.authApi.resendCode).toHaveBeenCalledWith('x@y.z')
    expect(useAuthStore.getState().devVerificationCode).toBe('654321')
    expect(result.detail).toBe('ok')
  })
})
