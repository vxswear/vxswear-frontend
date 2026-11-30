'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  activateMembership,
  login as apiLogin,
  logout as apiLogout,
  me,
  register as apiRegister,
  storedUser,
  type SessionUser,
} from '@/lib/api'

interface AuthValue {
  user: SessionUser | null
  ready: boolean
  isMember: boolean
  signIn: (email: string, password: string) => Promise<SessionUser>
  signUp: (name: string, email: string, phone: string, password: string) => Promise<SessionUser>
  signOut: () => Promise<void>
  joinClub: () => Promise<SessionUser | null>
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [ready, setReady] = useState(false)

  // Hydrate from localStorage immediately, then reconcile with the API.
  useEffect(() => {
    const stored = storedUser()
    setUser(stored)
    setReady(true)
    // No local session => nothing to reconcile; skips a pointless 401 on every load.
    if (!stored) return
    me()
      .then((next) => {
        if (next) setUser(next)
      })
      .catch(() => {
        /* offline — keep the stored session */
      })
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const next = await apiLogin(email, password)
    setUser(next)
    return next
  }, [])

  const signUp = useCallback(
    async (name: string, email: string, phone: string, password: string) => {
      const next = await apiRegister(name, email, phone, password)
      setUser(next)
      return next
    },
    [],
  )

  const signOut = useCallback(async () => {
    await apiLogout()
    setUser(null)
  }, [])

  const joinClub = useCallback(async () => {
    const next = await activateMembership()
    if (next) setUser(next)
    return next
  }, [])

  const refresh = useCallback(async () => {
    const next = await me()
    setUser(next)
  }, [])

  const value = useMemo<AuthValue>(
    () => ({
      user,
      ready,
      isMember: Boolean(user?.isMember),
      signIn,
      signUp,
      signOut,
      joinClub,
      refresh,
    }),
    [user, ready, signIn, signUp, signOut, joinClub, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
