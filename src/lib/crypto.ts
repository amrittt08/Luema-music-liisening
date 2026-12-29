/**
 * Password hashing for the local, client-side auth prototype.
 *
 * Passwords are never stored in plain text or compared as raw strings. Each
 * account gets a random salt and a PBKDF2-SHA-256 digest (120k iterations),
 * which is what a real backend would normally do server-side. Because this
 * prototype has no backend, hashes live in localStorage — see README.
 */

const encoder = new TextEncoder()

export type PasswordRecord = {
  hash: string
  salt: string
  iterations: number
}

const ITERATIONS = 120_000

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function hexToBytes(hex: string): Uint8Array {
  const length = hex.length / 2
  const bytes = new Uint8Array(length)
  for (let i = 0; i < length; i += 1) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  }
  return bytes
}

export function randomHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength)
  crypto.getRandomValues(bytes)
  return bytesToHex(bytes)
}

async function pbkdf2(password: string, saltHex: string, iterations: number): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const salt = hexToBytes(saltHex)
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations, hash: 'SHA-256' },
    key,
    256,
  )
  return bytesToHex(new Uint8Array(bits))
}

export async function hashPassword(password: string): Promise<PasswordRecord> {
  const salt = randomHex(16)
  const hash = await pbkdf2(password, salt, ITERATIONS)
  return { hash, salt, iterations: ITERATIONS }
}

export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let mismatch = 0
  for (let i = 0; i < a.length; i += 1) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return mismatch === 0
}

export async function verifyPassword(
  password: string,
  record: PasswordRecord,
): Promise<boolean> {
  const hash = await pbkdf2(password, record.salt, record.iterations)
  return constantTimeEqual(hash, record.hash)
}

export type PasswordStrength = {
  score: 0 | 1 | 2 | 3 | 4
  label: string
}

export function passwordStrength(password: string): PasswordStrength {
  if (!password) return { score: 0, label: 'Enter a password' }

  let score = 0
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  const capped = Math.min(4, score) as 0 | 1 | 2 | 3 | 4
  const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']
  return { score: capped, label: labels[capped] }
}


const COMMON_PASSWORDS = new Set([
  'password',
  'password1',
  'password123',
  '12345678',
  '123456789',
  'qwerty123',
  'qwertyuiop',
  'letmein1',
  'iloveyou',
  'admin123',
  'welcome1',
  'abc12345',
  'lumen1234',
])

/**
 * Shared password policy for signup, password changes and resets. Returns a
 * human-readable problem, or null when the password is acceptable.
 */
export function passwordIssue(
  password: string,
  context?: { email?: string; name?: string },
): string | null {
  if (password.length < 8) return 'Use at least 8 characters.'
  if (password.length > 128) return 'Keep your password under 128 characters.'

  const lower = password.toLowerCase()
  if (COMMON_PASSWORDS.has(lower)) {
    return 'That password is too common. Choose something unique.'
  }

  const local = context?.email?.split('@')[0]?.toLowerCase()
  if (local && local.length >= 3 && lower.includes(local)) {
    return 'Avoid putting your email address in your password.'
  }

  const first = context?.name?.trim().toLowerCase().split(/\s+/)[0]
  if (first && first.length >= 3 && lower.includes(first)) {
    return 'Avoid putting your name in your password.'
  }

  return null
}
