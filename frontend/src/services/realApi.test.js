// ── src/services/realApi.test.js ─────────────────────────────────────────────
// Tests unitaires du service API réel (authRealApi) avec axios moqué.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ENDPOINTS } from '../config/api'

// Mock axios : on intercepte apiClient.post/get/patch sans toucher le réseau.
const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  get: vi.fn(),
  patch: vi.fn(),
}))

vi.mock('axios', () => ({
  default: {
    create: () => ({
      post: mocks.post,
      get: mocks.get,
      patch: mocks.patch,
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    }),
  },
}))

import { authRealApi } from './realApi'

beforeEach(() => {
  mocks.post.mockReset()
  mocks.get.mockReset()
  mocks.patch.mockReset()
  localStorage.clear()
})

describe('authRealApi', () => {
  describe('loginWithCredentials', () => {
    it('appelle /auth/login/ et stocke les tokens JWT', async () => {
      mocks.post.mockResolvedValueOnce({
        data: { token: 'tok-1', refresh: 'ref-1', user: { id: 1, email: 'a@b.c' } },
      })

      const result = await authRealApi.loginWithCredentials('a@b.c', 'secret')

      expect(mocks.post).toHaveBeenCalledWith(ENDPOINTS.LOGIN, {
        email: 'a@b.c',
        password: 'secret',
      })
      expect(localStorage.getItem('edu_auth_token')).toBe('tok-1')
      expect(localStorage.getItem('edu_refresh_token')).toBe('ref-1')
      expect(result.user.id).toBe(1)
    })
  })

  describe('verifyEmail', () => {
    it('appelle /auth/verify-email/ et stocke les tokens', async () => {
      mocks.post.mockResolvedValueOnce({
        data: { token: 'tok-v', refresh: 'ref-v', user: { id: 2, email: 'x@y.z' } },
      })

      const result = await authRealApi.verifyEmail('x@y.z', '123456')

      expect(mocks.post).toHaveBeenCalledWith(ENDPOINTS.VERIFY_EMAIL, {
        email: 'x@y.z',
        code: '123456',
      })
      expect(localStorage.getItem('edu_auth_token')).toBe('tok-v')
      expect(localStorage.getItem('edu_refresh_token')).toBe('ref-v')
      expect(result.user.id).toBe(2)
    })

    it("ne stocke pas de token si la réponse n'en contient pas", async () => {
      mocks.post.mockResolvedValueOnce({ data: { detail: 'ok' } })
      await authRealApi.verifyEmail('x@y.z', '000000')
      expect(localStorage.getItem('edu_auth_token')).toBeNull()
    })
  })

  describe('resendCode', () => {
    it('appelle /auth/resend-code/ et renvoie les données', async () => {
      mocks.post.mockResolvedValueOnce({ data: { detail: 'envoyé', dev_verification_code: '654321' } })

      const result = await authRealApi.resendCode('x@y.z')

      expect(mocks.post).toHaveBeenCalledWith(ENDPOINTS.RESEND_CODE, { email: 'x@y.z' })
      expect(result.detail).toBe('envoyé')
      expect(result.dev_verification_code).toBe('654321')
    })
  })

  describe('forgotPassword', () => {
    it('appelle /auth/forgot-password/ et renvoie les données', async () => {
      mocks.post.mockResolvedValueOnce({ data: { detail: 'envoyé' } })
      const result = await authRealApi.forgotPassword('a@b.c')
      expect(mocks.post).toHaveBeenCalledWith(ENDPOINTS.FORGOT, { email: 'a@b.c' })
      expect(result.detail).toBe('envoyé')
    })
  })

  describe('logout', () => {
    it('appelle /auth/logout/ avec le refresh et nettoie le localStorage', async () => {
      localStorage.setItem('edu_auth_token', 'tok')
      localStorage.setItem('edu_refresh_token', 'ref-1')
      mocks.post.mockResolvedValueOnce({ data: { detail: 'ok' } })

      await authRealApi.logout()

      expect(mocks.post).toHaveBeenCalledWith(ENDPOINTS.LOGOUT, { refresh: 'ref-1' })
      expect(localStorage.getItem('edu_auth_token')).toBeNull()
      expect(localStorage.getItem('edu_refresh_token')).toBeNull()
    })

    it('ne plante pas sans refresh token', async () => {
      await expect(authRealApi.logout()).resolves.toBeUndefined()
      expect(mocks.post).not.toHaveBeenCalled()
    })
  })

  describe('getCurrentUser', () => {
    it('appelle /auth/me/ et renvoie les données', async () => {
      mocks.get.mockResolvedValueOnce({ data: { id: 9, email: 'me@x.io' } })
      const result = await authRealApi.getCurrentUser()
      expect(mocks.get).toHaveBeenCalledWith(ENDPOINTS.ME)
      expect(result.id).toBe(9)
    })
  })
})
