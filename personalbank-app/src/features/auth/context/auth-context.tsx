import { Capacitor } from '@capacitor/core'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { configureApiAuth } from '../../../lib/api-client'
import { queryClient } from '../../../lib/react-query'
import { loginRequest, logoutRequest } from '../api/auth-api'
import { AuthContext, type AuthContextValue } from '../hooks/use-auth'
import {
  saveBiometricCredentials,
  saveRememberedProfile,
} from '../services/biometric-auth'
import type { AuthSession } from '../types/auth.types'

const STORAGE_KEY = 'personalbank.auth.session'

function getSessionStorage(): Storage {
  return Capacitor.isNativePlatform() ? sessionStorage : localStorage
}

function readStoredSession(): AuthSession | null {
  try {
    const storage = getSessionStorage()
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AuthSession
    if (!parsed.accessToken || !parsed.expiresAt) return null
    if (Date.now() >= new Date(parsed.expiresAt).getTime()) {
      storage.removeItem(STORAGE_KEY)
      return null
    }
    return parsed
  } catch {
    getSessionStorage().removeItem(STORAGE_KEY)
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() =>
    readStoredSession(),
  )

  const clearSession = useCallback(() => {
    getSessionStorage().removeItem(STORAGE_KEY)
    queryClient.clear()
    setSession(null)
  }, [])

  useEffect(() => {
    configureApiAuth(
      () => session?.accessToken ?? null,
      () => clearSession(),
    )
  }, [session, clearSession])

  const login = useCallback(async (username: string, password: string) => {
    const response = await loginRequest({ username, password })
    const nextSession: AuthSession = {
      username,
      accessToken: response.accessToken,
      expiresAt: response.expiresAt,
    }
    getSessionStorage().setItem(STORAGE_KEY, JSON.stringify(nextSession))
    saveRememberedProfile(username, password)
    void saveBiometricCredentials(username, password)
    setSession(nextSession)
  }, [])

  const logout = useCallback(async () => {
    try {
      if (session?.accessToken) {
        await logoutRequest()
      }
    } catch {
      // Clear local session even if backend token already expired
    } finally {
      clearSession()
    }
  }, [session, clearSession])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      login,
      logout,
    }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
