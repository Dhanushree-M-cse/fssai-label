/**
 * authService.js — Unified authentication service supporting both the Flask backend
 * and zero-backend browser mode (on Vercel when VITE_API_URL is unset).
 */
import {
  AUTH_TOKEN_KEY,
  isBrowserOnlyMode,
  registerApi,
  loginApi,
  meApi,
  logoutApi,
  getApiErrorMessage,
} from './api'

export const AUTH_USER_KEY = 'fssai_auth_user'
const LOCAL_USERS_KEY = 'fssai_verifier_users_v1'
const AUTH_MODE_KEY = 'fssai_auth_mode'

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

function readLocalUsers() {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocalUsers(users) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users))
}

function randomHex(byteLen = 16) {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint8Array(byteLen)
    crypto.getRandomValues(arr)
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('')
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`
}

async function hashPasswordWithSalt(password, salt) {
  const input = `${salt}:${password}`
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const data = new TextEncoder().encode(input)
    const digest = await crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
  }
  // Fallback non-subtle hash for legacy HTTP-only contexts
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}

function sanitizeUser(u) {
  if (!u) return null
  return {
    id: u.id,
    full_name: u.full_name,
    email: u.email,
    created_at: u.created_at,
  }
}

function formatNow() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

function persistSession(token, user, mode) {
  localStorage.setItem(AUTH_TOKEN_KEY, token)
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(sanitizeUser(user)))
  localStorage.setItem(AUTH_MODE_KEY, mode)
}

export function clearSession() {
  localStorage.removeItem(AUTH_TOKEN_KEY)
  localStorage.removeItem(AUTH_USER_KEY)
  localStorage.removeItem(AUTH_MODE_KEY)
}

export function getStoredSession() {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_KEY) || ''
    const rawUser = localStorage.getItem(AUTH_USER_KEY)
    const mode = localStorage.getItem(AUTH_MODE_KEY) || 'browser'
    const user = rawUser ? JSON.parse(rawUser) : null
    if (token && user?.email) {
      return { token, user, mode }
    }
  } catch {
    // Ignore storage errors
  }
  return { token: '', user: null, mode: isBrowserOnlyMode() ? 'browser' : 'backend' }
}

function canFallbackToBrowser(err) {
  const status = err.response?.status
  return status === 404 || status === 405 || err.code === 'ERR_NETWORK' || !err.response
}

async function localRegister({ full_name, email, password }) {
  const name = (full_name || '').trim()
  const normalizedEmail = (email || '').trim().toLowerCase()
  const pw = password || ''

  if (name.length < 2) throw new Error('Full name must be at least 2 characters long.')
  if (!EMAIL_RE.test(normalizedEmail)) throw new Error('Please enter a valid email address.')
  if (pw.length < 6) throw new Error('Password must be at least 6 characters long.')

  const users = readLocalUsers()
  if (users.some((u) => u.email === normalizedEmail)) {
    throw new Error('An account with this email already exists.')
  }

  const salt = randomHex(16)
  const passwordHash = await hashPasswordWithSalt(pw, salt)
  const nextId = users.length ? Math.max(...users.map((u) => Number(u.id) || 0)) + 1 : 1
  const newUser = {
    id: nextId,
    full_name: name,
    email: normalizedEmail,
    salt,
    password_hash: passwordHash,
    created_at: formatNow(),
  }
  writeLocalUsers([...users, newUser])

  const publicUser = sanitizeUser(newUser)
  const token = `local_${randomHex(24)}`
  persistSession(token, publicUser, 'browser')
  return { token, user: publicUser, mode: 'browser' }
}

async function localLogin({ email, password }) {
  const normalizedEmail = (email || '').trim().toLowerCase()
  const pw = password || ''

  if (!normalizedEmail || !pw) throw new Error('Email and password are required.')

  const users = readLocalUsers()
  const found = users.find((u) => u.email === normalizedEmail)
  if (!found) {
    throw new Error('Invalid email or password.')
  }

  const expected = await hashPasswordWithSalt(pw, found.salt)
  if (expected !== found.password_hash) {
    throw new Error('Invalid email or password.')
  }

  const publicUser = sanitizeUser(found)
  const token = `local_${randomHex(24)}`
  persistSession(token, publicUser, 'browser')
  return { token, user: publicUser, mode: 'browser' }
}

export async function registerUser({ full_name, email, password }) {
  if (isBrowserOnlyMode()) {
    return localRegister({ full_name, email, password })
  }
  try {
    const res = await registerApi({ full_name, email, password })
    const { token, user } = res.data
    persistSession(token, user, 'backend')
    return { token, user: sanitizeUser(user), mode: 'backend' }
  } catch (err) {
    if (canFallbackToBrowser(err)) {
      return localRegister({ full_name, email, password })
    }
    throw new Error(getApiErrorMessage(err, 'Registration failed. Please try again.'))
  }
}

export async function loginUser({ email, password }) {
  if (isBrowserOnlyMode()) {
    return localLogin({ email, password })
  }
  try {
    const res = await loginApi({ email, password })
    const { token, user } = res.data
    persistSession(token, user, 'backend')
    return { token, user: sanitizeUser(user), mode: 'backend' }
  } catch (err) {
    if (canFallbackToBrowser(err)) {
      return localLogin({ email, password })
    }
    throw new Error(getApiErrorMessage(err, 'Login failed. Please check your credentials.'))
  }
}

export async function restoreSession() {
  const stored = getStoredSession()
  if (!stored.token || !stored.user) {
    return { token: '', user: null, mode: isBrowserOnlyMode() ? 'browser' : 'backend' }
  }

  if (stored.mode === 'browser' || stored.token.startsWith('local_') || isBrowserOnlyMode()) {
    return stored
  }

  try {
    const res = await meApi()
    const freshUser = sanitizeUser(res.data?.user || stored.user)
    persistSession(stored.token, freshUser, 'backend')
    return { token: stored.token, user: freshUser, mode: 'backend' }
  } catch (err) {
    if (err.response?.status === 401) {
      clearSession()
      return { token: '', user: null, mode: 'backend' }
    }
    // Keep stored session when backend is temporarily unreachable
    return stored
  }
}

export async function logoutUser() {
  const stored = getStoredSession()
  if (stored.mode === 'backend' && stored.token && !stored.token.startsWith('local_')) {
    try {
      await logoutApi()
    } catch {
      // Clear local session regardless of network error
    }
  }
  clearSession()
}
