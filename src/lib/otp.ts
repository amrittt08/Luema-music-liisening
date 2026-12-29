import { hashPassword, type PasswordRecord } from './crypto'

/**
 * One-time passcodes for the two-step sign-in / signup flow.
 *
 * The plaintext code is only held in memory long enough to be shown in the
 * prototype inbox; what is kept on the pending challenge is a salted PBKDF2
 * hash. Challenges are never written to storage, so a reload discards them and
 * the listener has to pass the password step again.
 */

export type OtpPurpose = 'login' | 'verify-email' | 'reset-password'

export type OtpChallenge = {
  email: string
  purpose: OtpPurpose
  remember: boolean
  createdAt: number
  expiresAt: number
  resendAvailableAt: number
  resends: number
  attemptsLeft: number
  hash: PasswordRecord
}

export const OTP_TTL_MS = 5 * 60 * 1000
export const OTP_RESEND_COOLDOWN_MS = 30 * 1000
export const OTP_MAX_RESENDS = 4
export const OTP_MAX_ATTEMPTS = 5
export const OTP_LENGTH = 6

/**
 * Cryptographically-random six-digit code. Rejection sampling keeps every digit
 * uniformly distributed instead of biasing the first six values of a byte.
 */
export function createOtpCode(): string {
  const digits: string[] = []
  const buffer = new Uint8Array(1)

  while (digits.length < OTP_LENGTH) {
    crypto.getRandomValues(buffer)
    if (buffer[0] < 250) digits.push(String(buffer[0] % 10))
  }

  return digits.join('')
}

export async function createChallenge(
  email: string,
  purpose: OtpPurpose,
  remember: boolean,
): Promise<{ challenge: OtpChallenge; code: string }> {
  const code = createOtpCode()
  const hash = await hashPassword(code)
  const now = Date.now()

  return {
    code,
    challenge: {
      email,
      purpose,
      remember,
      createdAt: now,
      expiresAt: now + OTP_TTL_MS,
      resendAvailableAt: now + OTP_RESEND_COOLDOWN_MS,
      resends: 0,
      attemptsLeft: OTP_MAX_ATTEMPTS,
      hash,
    },
  }
}
