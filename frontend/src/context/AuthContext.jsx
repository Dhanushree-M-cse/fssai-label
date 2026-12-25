import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import {
  registerUser,
  loginUser,
  restoreSession,
  logoutUser,
  getStoredSession,
} from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const initial = getStoredSession()
  const [user, setUser] = useState(initial.user)
  const [token, setToken] = useState(initial.token)
  const [authMode, setAuthMode] = useState(initial.mode)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    restoreSession()
      .then((session) => {
        if (!active) return
        setUser(session.user)
        setToken(session.token)
        setAuthMode(session.mode)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const session = await loginUser(credentials)
    setUser(session.user)
    setToken(session.token)
    setAuthMode(session.mode)
    return session
  }, [])

  const register = useCallback(async (details) => {
    const session = await registerUser(details)
    setUser(session.user)
    setToken(session.token)
    setAuthMode(session.mode)
    return session
  }, [])

  const logout = useCallback(async () => {
    await logoutUser()
    setUser(null)
    setToken('')
  }, [])

  const value = {
    user,
    token,
    authMode,
    loading,
    isAuthenticated: Boolean(user && token),
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.')
  }
  return ctx
}
