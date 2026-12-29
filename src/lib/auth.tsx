/* eslint-disable react-refresh/only-export-components -- provider module also exports its hook and helpers */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  hashPassword,
  verifyPassword,
  randomHex,
  type PasswordRecord,
} from './crypto'
import { readJSON, removeKey, removeSessionKey, writeJSON } from './storage'

export type PublicUser = {
  id: string
  name: string
  email: string
  createdAt: number
}

type StoredUser = PublicUser & {
  password: PasswordRecord
}

type UsersMap = Record<string, StoredUser>

type SessionRecord = {
  userId: string
  email: string
  expiresAt: number
  remember: boolean
}

export type AuthResult = { ok: true } | { ok: false; message: string }

type AuthContextValue = {
  user: PublicUser | null
  status: 'loading' | 'ready'
  login: (email: string, password: string, remember: boolean) => Promise<AuthResult>
  signup: (name: string, email: string, password: string) => Promise<AuthResult>
  logout: () => void
  updateName: (name: string) => AuthResult
  changePassword: (currentPassword: string, nextPassword: string) => Promise<AuthResult>
  deleteAccount: (password: string) => Promise<AuthResult>
}

const USERS_KEY = 'lumen.users.v1'
const SESSION_KEY = 'lumen.session.v1'

export const DEMO_EMAIL = 'demo@lumen.fm'
export const DEMO_PASSWORD = 'lumen1234'

const REMEMBER_MS = 30 * 24 * 60 * 60 * 1000
const BROWSER_SESSION_MS = 12 * 60 * 60 * 1000

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function likesKey(userId: string) {
  return `lumen.likes.v1.${userId}`
}

export function historyKey(userId: string) {
  return `lumen.history.v1.${userId}`
}

function loadUsers(): UsersMap {
  const users = readJSON<UsersMap>(USERS_KEY, {})
  return users && typeof users === 'object' ? users : {}
}

function saveUsers(users: UsersMap) {
  writeJSON(USERS_KEY, users)
}

function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  }
}

function clearSession() {
  removeKey(SESSION_KEY)
  removeSessionKey(SESSION_KEY)
}

function readSession(): SessionRecord | null {
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(SESSION_KEY) ?? window.sessionStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
  if (!raw) return null

  try {
    const session = JSON.parse(raw) as SessionRecord
    if (!session?.userId || !session.email || session.expiresAt < Date.now()) {
      clearSession()
      return null
    }
    return session
  } catch {
    clearSession()
    return null
  }
}

function persistSession(session: SessionRecord) {
  clearSession()
  try {
    const target = session.remember ? window.localStorage : window.sessionStorage
    target.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {
    // If storage is unavailable the user stays signed in for this tab only.
  }
}

/** Creates the seeded demo listener so the login screen is always usable. */
async function ensureDemoUser() {
  const users = loadUsers()
  if (users[DEMO_EMAIL]) return

  users[DEMO_EMAIL] = {
    id: 'demo-listener',
    name: 'Avery Sen',
    email: DEMO_EMAIL,
    createdAt: Date.now() - 212 * 24 * 60 * 60 * 1000,
    password: await hashPassword(DEMO_PASSWORD),
  }
  saveUsers(users)
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready'>('loading')

  useEffect(() => {
    let cancelled = false

    const restore = async () => {
      try {
        await ensureDemoUser()
      } catch {
        // A hashing failure should not lock the app; demo sign-in reports it.
      }

      const session = readSession()
      const users = session ? loadUsers() : {}
      const stored = session ? users[session.email] : undefined

      if (cancelled) return
      if (stored) {
        setUser(toPublicUser(stored))
      } else if (session) {
        clearSession()
      }
      setStatus('ready')
    }

    void restore()

    return () => {
      cancelled = true
    }
  }, [])

  // Keep tabs in sync when one of them signs out or switches accounts.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== SESSION_KEY) return
      const session = readSession()
      const users = loadUsers()
      const stored = session ? users[session.email] : undefined
      setUser(stored ? toPublicUser(stored) : null)
    }

    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const login = useCallback(
    async (email: string, password: string, remember: boolean): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase()
      if (!normalized || !password) {
        return { ok: false, message: 'Enter your email and password to continue.' }
      }

      const users = loadUsers()
      const stored = users[normalized]
      const invalid: AuthResult = { ok: false, message: 'Email or password is incorrect.' }

      if (!stored) return invalid

      const valid = await verifyPassword(password, stored.password)
      if (!valid) return invalid

      persistSession({
        userId: stored.id,
        email: stored.email,
        remember,
        expiresAt: Date.now() + (remember ? REMEMBER_MS : BROWSER_SESSION_MS),
      })
      setUser(toPublicUser(stored))
      return { ok: true }
    },
    [],
  )

  const signup = useCallback(
    async (name: string, email: string, password: string): Promise<AuthResult> => {
      const trimmedName = name.trim()
      const normalized = email.trim().toLowerCase()

      if (trimmedName.length < 2) {
        return { ok: false, message: 'Please tell us your name (at least 2 characters).' }
      }
      if (!EMAIL_PATTERN.test(normalized)) {
        return { ok: false, message: 'That email address does not look right.' }
      }
      if (password.length < 8) {
        return { ok: false, message: 'Use at least 8 characters for your password.' }
      }

      const users = loadUsers()
      if (users[normalized]) {
        return { ok: false, message: 'An account with this email already exists. Try signing in.' }
      }

      const stored: StoredUser = {
        id: randomHex(8),
        name: trimmedName,
        email: normalized,
        createdAt: Date.now(),
        password: await hashPassword(password),
      }

      users[normalized] = stored
      saveUsers(users)
      persistSession({
        userId: stored.id,
        email: stored.email,
        remember: true,
        expiresAt: Date.now() + REMEMBER_MS,
      })
      setUser(toPublicUser(stored))
      return { ok: true }
    },
    [],
  )

  const logout = useCallback(() => {
    clearSession()
    setUser(null)
  }, [])

  const updateName = useCallback(
    (name: string): AuthResult => {
      if (!user) return { ok: false, message: 'You are not signed in.' }
      const trimmed = name.trim()
      if (trimmed.length < 2) {
        return { ok: false, message: 'Your name needs at least 2 characters.' }
      }

      const users = loadUsers()
      const stored = users[user.email]
      if (!stored) return { ok: false, message: 'Account not found. Please sign in again.' }

      stored.name = trimmed
      saveUsers(users)
      setUser({ ...user, name: trimmed })
      return { ok: true }
    },
    [user],
  )

  const changePassword = useCallback(
    async (currentPassword: string, nextPassword: string): Promise<AuthResult> => {
      if (!user) return { ok: false, message: 'You are not signed in.' }
      if (nextPassword.length < 8) {
        return { ok: false, message: 'Your new password needs at least 8 characters.' }
      }
      if (currentPassword === nextPassword) {
        return { ok: false, message: 'Choose a password you have not used before.' }
      }

      const users = loadUsers()
      const stored = users[user.email]
      if (!stored) return { ok: false, message: 'Account not found. Please sign in again.' }

      const valid = await verifyPassword(currentPassword, stored.password)
      if (!valid) return { ok: false, message: 'Your current password is incorrect.' }

      stored.password = await hashPassword(nextPassword)
      saveUsers(users)
      return { ok: true }
    },
    [user],
  )

  const deleteAccount = useCallback(
    async (password: string): Promise<AuthResult> => {
      if (!user) return { ok: false, message: 'You are not signed in.' }

      const users = loadUsers()
      const stored = users[user.email]
      if (!stored) return { ok: false, message: 'Account not found.' }

      const valid = await verifyPassword(password, stored.password)
      if (!valid) return { ok: false, message: 'Password is incorrect.' }

      delete users[user.email]
      saveUsers(users)
      removeKey(likesKey(user.id))
      removeKey(historyKey(user.id))
      clearSession()
      setUser(null)
      return { ok: true }
    },
    [user],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      login,
      signup,
      logout,
      updateName,
      changePassword,
      deleteAccount,
    }),
    [user, status, login, signup, logout, updateName, changePassword, deleteAccount],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return context
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name
}
