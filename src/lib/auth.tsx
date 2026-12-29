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
  passwordIssue,
  type PasswordRecord,
} from './crypto'
import {
  createChallenge,
  OTP_MAX_RESENDS,
  OTP_MAX_ATTEMPTS,
  type OtpChallenge,
  type OtpPurpose,
} from './otp'
import { readJSON, removeKey, removeSessionKey, writeJSON } from './storage'

export type PublicUser = {
  id: string
  name: string
  email: string
  createdAt: number
}

type StoredUser = PublicUser & {
  password: PasswordRecord
  /** Set once the listener has passed the email code step. */
  verified: boolean
  /** Bumped on password change so stale sessions stop restoring. */
  version: number
}

type UsersMap = Record<string, StoredUser>

type SessionRecord = {
  userId: string
  email: string
  version: number
  createdAt: number
  expiresAt: number
  remember: boolean
}

export type AuthResult = { ok: true } | { ok: false; message: string }

export type PendingOtp = {
  email: string
  purpose: OtpPurpose
  expiresAt: number
  resendAvailableAt: number
  attemptsLeft: number
  resendsLeft: number
  demoCode: string | null
}

export type SessionInfo = {
  createdAt: number
  expiresAt: number
  remember: boolean
}

type AuthContextValue = {
  user: PublicUser | null
  status: 'loading' | 'ready'
  sessionInfo: SessionInfo | null
  pendingOtp: PendingOtp | null
  passwordReset: { email: string } | null
  login: (email: string, password: string, remember: boolean) => Promise<AuthResult>
  signup: (name: string, email: string, password: string) => Promise<AuthResult>
  verifyOtp: (code: string) => Promise<AuthResult>
  resendOtp: () => Promise<AuthResult>
  cancelOtp: () => void
  requestPasswordReset: (email: string) => Promise<AuthResult>
  completePasswordReset: (newPassword: string) => Promise<AuthResult>
  cancelPasswordReset: () => void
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

const MAX_PASSWORD_FAILURES = 5
const PASSWORD_LOCK_MS = 60 * 1000

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function likesKey(userId: string) {
  return `lumen.likes.v1.${userId}`
}

export function historyKey(userId: string) {
  return `lumen.history.v1.${userId}`
}

function throttleKey(email: string) {
  return `lumen.throttle.v1.${email}`
}

type Throttle = { failures: number; lockedUntil: number }

function readThrottle(email: string): Throttle {
  const raw = readJSON<{ failures?: number; lockedUntil?: number }>(throttleKey(email), {})
  return {
    failures: typeof raw.failures === 'number' && raw.failures > 0 ? raw.failures : 0,
    lockedUntil: typeof raw.lockedUntil === 'number' ? raw.lockedUntil : 0,
  }
}

function writeThrottle(email: string, value: Throttle) {
  writeJSON(throttleKey(email), value)
}

function clearThrottle(email: string) {
  removeKey(throttleKey(email))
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
    if (!session?.userId || !session.email || !session.expiresAt) {
      clearSession()
      return null
    }
    if (session.expiresAt < Date.now()) {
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
    verified: true,
    version: 0,
  }
  saveUsers(users)
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready'>('loading')
  const [session, setSession] = useState<SessionRecord | null>(null)
  const [pendingChallenge, setPendingChallenge] = useState<OtpChallenge | null>(null)
  const [demoCode, setDemoCode] = useState<string | null>(null)
  const [passwordResetEmail, setPasswordResetEmail] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const restore = async () => {
      try {
        await ensureDemoUser()
      } catch {
        // A hashing failure should not lock the app; sign-in reports it.
      }

      const storedSession = readSession()
      const users = storedSession ? loadUsers() : {}
      const stored = storedSession ? users[storedSession.email] : undefined
      const versionMatches =
        storedSession && stored ? (storedSession.version ?? 0) === (stored.version ?? 0) : false

      if (cancelled) return
      if (stored && versionMatches) {
        setUser(toPublicUser(stored))
        setSession(storedSession)
      } else if (storedSession) {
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
      const storedSession = readSession()
      const users = loadUsers()
      const stored = storedSession ? users[storedSession.email] : undefined
      const restored =
        storedSession && stored && (storedSession.version ?? 0) === (stored.version ?? 0)
          ? { storedSession, stored }
          : null

      setUser(restored ? toPublicUser(restored.stored) : null)
      setSession(restored ? restored.storedSession : null)
    }

    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const clearPending = useCallback(() => {
    setPendingChallenge(null)
    setDemoCode(null)
  }, [])

  const login = useCallback(
    async (email: string, password: string, remember: boolean): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase()
      if (!normalized || !password) {
        return { ok: false, message: 'Enter your email and password to continue.' }
      }
      if (!EMAIL_PATTERN.test(normalized)) {
        return { ok: false, message: 'Enter a valid email address.' }
      }

      setPasswordResetEmail(null)
      const throttle = readThrottle(normalized)
      if (throttle.lockedUntil > Date.now()) {
        const seconds = Math.ceil((throttle.lockedUntil - Date.now()) / 1000)
        return {
          ok: false,
          message: `Too many failed attempts. Try again in ${seconds} second${seconds === 1 ? '' : 's'}.`,
        }
      }

      const users = loadUsers()
      const stored = users[normalized]
      const invalid: AuthResult = { ok: false, message: 'Email or password is incorrect.' }

      if (!stored) return invalid

      const valid = await verifyPassword(password, stored.password)
      if (!valid) {
        const failures = throttle.failures + 1
        if (failures >= MAX_PASSWORD_FAILURES) {
          writeThrottle(normalized, { failures: 0, lockedUntil: Date.now() + PASSWORD_LOCK_MS })
          return {
            ok: false,
            message: 'Too many failed attempts. Sign-in is locked for 60 seconds.',
          }
        }
        writeThrottle(normalized, { failures, lockedUntil: 0 })
        return invalid
      }

      clearThrottle(normalized)
      const { challenge, code } = await createChallenge(normalized, 'login', remember)
      setPendingChallenge(challenge)
      setDemoCode(code)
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
      const issue = passwordIssue(password, { email: normalized, name: trimmedName })
      if (issue) return { ok: false, message: issue }

      const users = loadUsers()
      if (users[normalized]) {
        return { ok: false, message: 'An account with this email already exists. Try signing in.' }
      }

      users[normalized] = {
        id: randomHex(8),
        name: trimmedName,
        email: normalized,
        createdAt: Date.now(),
        password: await hashPassword(password),
        verified: false,
        version: 0,
      }
      saveUsers(users)

      // No session yet: the account is activated by the email code step.
      setPasswordResetEmail(null)
      const { challenge, code } = await createChallenge(normalized, 'verify-email', true)
      setPendingChallenge(challenge)
      setDemoCode(code)
      return { ok: true }
    },
    [],
  )

  const verifyOtp = useCallback(
    async (code: string): Promise<AuthResult> => {
      if (!pendingChallenge) {
        return { ok: false, message: 'Your verification session ended. Please sign in again.' }
      }
      if (Date.now() > pendingChallenge.expiresAt) {
        return { ok: false, message: 'This code has expired. Request a new one.' }
      }
      if (pendingChallenge.attemptsLeft <= 0) {
        return { ok: false, message: 'Too many incorrect codes. Start over to try again.' }
      }

      const digits = code.replace(/\s/g, '')
      if (!/^\d{6}$/.test(digits)) {
        return { ok: false, message: 'Enter the six-digit code from your email.' }
      }

      const valid = await verifyPassword(digits, pendingChallenge.hash)
      if (!valid) {
        const attemptsLeft = pendingChallenge.attemptsLeft - 1
        setPendingChallenge({ ...pendingChallenge, attemptsLeft })
        if (attemptsLeft <= 0) {
          return { ok: false, message: 'Too many incorrect codes. Start over to try again.' }
        }
        return {
          ok: false,
          message: `That code is not right. ${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} remaining.`,
        }
      }

      if (pendingChallenge.purpose === 'reset-password') {
        // A verified reset code grants permission to set a new password; no
        // session is issued until that password is submitted.
        setPasswordResetEmail(pendingChallenge.email)
        clearPending()
        return { ok: true }
      }

      const users = loadUsers()
      const stored = users[pendingChallenge.email]
      if (!stored) {
        clearPending()
        return { ok: false, message: 'We could not find that account. Please sign in again.' }
      }

      stored.verified = true
      if (typeof stored.version !== 'number') stored.version = 0
      saveUsers(users)

      const now = Date.now()
      const record: SessionRecord = {
        userId: stored.id,
        email: stored.email,
        version: stored.version,
        createdAt: now,
        expiresAt: now + (pendingChallenge.remember ? REMEMBER_MS : BROWSER_SESSION_MS),
        remember: pendingChallenge.remember,
      }

      persistSession(record)
      setSession(record)
      setUser(toPublicUser(stored))
      clearPending()
      return { ok: true }
    },
    [pendingChallenge, clearPending],
  )

  const resendOtp = useCallback(async (): Promise<AuthResult> => {
    if (!pendingChallenge) {
      return { ok: false, message: 'Your verification session ended. Please sign in again.' }
    }
    if (pendingChallenge.attemptsLeft <= 0) {
      return { ok: false, message: 'Too many incorrect codes. Start over to try again.' }
    }
    if (pendingChallenge.resends >= OTP_MAX_RESENDS) {
      return { ok: false, message: 'Too many codes requested. Start over to try again.' }
    }

    const now = Date.now()
    if (now < pendingChallenge.resendAvailableAt) {
      const seconds = Math.ceil((pendingChallenge.resendAvailableAt - now) / 1000)
      return {
        ok: false,
        message: `Please wait ${seconds} second${seconds === 1 ? '' : 's'} before requesting another code.`,
      }
    }

    const { challenge, code } = await createChallenge(
      pendingChallenge.email,
      pendingChallenge.purpose,
      pendingChallenge.remember,
    )

    setPendingChallenge({
      ...challenge,
      resends: pendingChallenge.resends + 1,
    })
    setDemoCode(code)
    return { ok: true }
  }, [pendingChallenge])

  const cancelOtp = useCallback(() => {
    clearPending()
  }, [clearPending])

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    const normalized = email.trim().toLowerCase()
    if (!EMAIL_PATTERN.test(normalized)) {
      return { ok: false, message: 'Enter the email address you signed up with.' }
    }

    // A code is generated for every address, whether or not an account exists,
    // so the flow cannot be used to discover registered emails.
    setPasswordResetEmail(null)
    const { challenge, code } = await createChallenge(normalized, 'reset-password', false)
    setPendingChallenge(challenge)
    setDemoCode(code)
    return { ok: true }
  }, [])

  const completePasswordReset = useCallback(
    async (newPassword: string): Promise<AuthResult> => {
      if (!passwordResetEmail) {
        return { ok: false, message: 'Request a new reset code to continue.' }
      }
      const issue = passwordIssue(newPassword, { email: passwordResetEmail })
      if (issue) return { ok: false, message: issue }

      const users = loadUsers()
      const stored = users[passwordResetEmail]

      // Unknown addresses receive the same success response (no enumeration).
      if (stored) {
        const reused = await verifyPassword(newPassword, stored.password)
        if (reused) {
          return { ok: false, message: 'Choose a password you have not used before.' }
        }

        stored.password = await hashPassword(newPassword)
        stored.version = (stored.version ?? 0) + 1
        stored.verified = true
        saveUsers(users)
        clearThrottle(passwordResetEmail)
        clearSession()
        setSession(null)
        setUser(null)
      }

      setPasswordResetEmail(null)
      return { ok: true }
    },
    [passwordResetEmail],
  )

  const cancelPasswordReset = useCallback(() => {
    setPasswordResetEmail(null)
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setSession(null)
    clearPending()
    setPasswordResetEmail(null)
    setUser(null)
  }, [clearPending])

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
      const issue = passwordIssue(nextPassword, { email: user.email, name: user.name })
      if (issue) return { ok: false, message: issue }
      if (currentPassword === nextPassword) {
        return { ok: false, message: 'Choose a password you have not used before.' }
      }

      const users = loadUsers()
      const stored = users[user.email]
      if (!stored) return { ok: false, message: 'Account not found. Please sign in again.' }

      const valid = await verifyPassword(currentPassword, stored.password)
      if (!valid) return { ok: false, message: 'Your current password is incorrect.' }

      stored.password = await hashPassword(nextPassword)
      stored.version = (stored.version ?? 0) + 1
      saveUsers(users)

      // Keep this device signed in, with the new version. Any other stored
      // session with the old version will fail its restore check.
      const current = readSession()
      if (current && current.email === user.email) {
        const updated: SessionRecord = { ...current, version: stored.version }
        persistSession(updated)
        setSession(updated)
      }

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
      clearThrottle(user.email)
      clearSession()
      clearPending()
      setPasswordResetEmail(null)
      setSession(null)
      setUser(null)
      return { ok: true }
    },
    [user, clearPending],
  )

  const pendingOtp = useMemo<PendingOtp | null>(() => {
    if (!pendingChallenge) return null
    return {
      email: pendingChallenge.email,
      purpose: pendingChallenge.purpose,
      expiresAt: pendingChallenge.expiresAt,
      resendAvailableAt: pendingChallenge.resendAvailableAt,
      attemptsLeft: Math.min(pendingChallenge.attemptsLeft, OTP_MAX_ATTEMPTS),
      resendsLeft: Math.max(0, OTP_MAX_RESENDS - pendingChallenge.resends),
      demoCode,
    }
  }, [pendingChallenge, demoCode])

  const passwordReset = useMemo<{ email: string } | null>(
    () => (passwordResetEmail ? { email: passwordResetEmail } : null),
    [passwordResetEmail],
  )

  const sessionInfo = useMemo<SessionInfo | null>(
    () =>
      session
        ? { createdAt: session.createdAt, expiresAt: session.expiresAt, remember: session.remember }
        : null,
    [session],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      sessionInfo,
      pendingOtp,
      passwordReset,
      login,
      signup,
      verifyOtp,
      resendOtp,
      cancelOtp,
      requestPasswordReset,
      completePasswordReset,
      cancelPasswordReset,
      logout,
      updateName,
      changePassword,
      deleteAccount,
    }),
    [
      user,
      status,
      sessionInfo,
      pendingOtp,
      passwordReset,
      login,
      signup,
      verifyOtp,
      resendOtp,
      cancelOtp,
      requestPasswordReset,
      completePasswordReset,
      cancelPasswordReset,
      logout,
      updateName,
      changePassword,
      deleteAccount,
    ],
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
