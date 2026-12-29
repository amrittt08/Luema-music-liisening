import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  Clock3,
  Copy,
  Loader2,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { FormAlert } from './Field'

const LENGTH = 6

function countdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

/**
 * Step two of sign-in and signup: a six-digit code bound to the pending
 * challenge. Codes are single-use, expire after five minutes, allow five
 * attempts and are rate-limited on resend.
 */
type OtpChallengeProps = {
  /** Where to go once verification succeeds. */
  redirectTo?: string
  /** Overrides navigation, e.g. when another step follows the code. */
  onVerified?: () => void
  cancelLabel?: string
}

export function OtpChallenge({
  redirectTo = '/',
  onVerified,
  cancelLabel = 'Use a different account',
}: OtpChallengeProps) {
  const { pendingOtp, verifyOtp, resendOtp, cancelOtp } = useAuth()
  const navigate = useNavigate()

  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(''))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const inputs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  if (!pendingOtp) return null

  const expiresIn = Math.max(0, pendingOtp.expiresAt - now)
  const resendIn = Math.max(0, pendingOtp.resendAvailableAt - now)
  const expired = expiresIn <= 0
  const lockedOut = pendingOtp.attemptsLeft <= 0
  const code = digits.join('')
  const complete = code.length === LENGTH
  const isSignup = pendingOtp.purpose === 'verify-email'
  const isReset = pendingOtp.purpose === 'reset-password'

  const resetDigits = () => {
    setDigits(Array(LENGTH).fill(''))
    window.setTimeout(() => inputs.current[0]?.focus(), 0)
  }

  const handleDigit = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, '')
    setError(null)
    setNotice(null)

    if (!clean) {
      setDigits((prev) => prev.map((digit, position) => (position === index ? '' : digit)))
      return
    }

    setDigits((prev) => {
      const next = [...prev]
      clean
        .slice(0, LENGTH - index)
        .split('')
        .forEach((character, offset) => {
          next[index + offset] = character
        })
      return next
    })

    const focusIndex = Math.min(LENGTH - 1, index + clean.length)
    window.setTimeout(() => inputs.current[focusIndex]?.focus(), 0)
  }

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault()
      setDigits((prev) => prev.map((digit, position) => (position === index - 1 ? '' : digit)))
      inputs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault()
      inputs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowRight' && index < LENGTH - 1) {
      event.preventDefault()
      inputs.current[index + 1]?.focus()
    } else if (event.key === 'Enter') {
      event.preventDefault()
      void submit()
    }
  }

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault()
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH)
    if (!pasted) return
    setDigits(Array.from({ length: LENGTH }, (_, index) => pasted[index] ?? ''))
    setError(null)
    inputs.current[Math.min(LENGTH - 1, pasted.length - 1)]?.focus()
  }

  async function submit() {
    if (busy) return
    if (!complete) {
      setError('Enter all six digits from the code.')
      return
    }

    setBusy(true)
    setError(null)
    setNotice(null)
    const result = await verifyOtp(code)
    setBusy(false)

    if (result.ok) {
      if (onVerified) onVerified()
      else navigate(redirectTo, { replace: true })
      return
    }
    setError(result.message)
  }

  async function resend() {
    if (busy) return
    setBusy(true)
    setError(null)
    setNotice(null)
    const result = await resendOtp()
    setBusy(false)

    if (result.ok) {
      resetDigits()
      setNotice('A new code was generated. It replaces the previous one.')
    } else {
      setError(result.message)
    }
  }

  function startOver() {
    cancelOtp()
    setDigits(Array(LENGTH).fill(''))
    setError(null)
    setNotice(null)
  }

  async function copyCode() {
    if (!pendingOtp?.demoCode) return
    try {
      await navigator.clipboard?.writeText(pendingOtp.demoCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div>
      <span className="grid h-12 w-12 place-items-center rounded-full border border-amber/25 bg-amber/10 text-amber">
        <ShieldCheck className="h-5 w-5" />
      </span>

      <p className="mt-6 text-[10px] uppercase tracking-[0.28em] text-amber/80">
        Two-step verification
      </p>
      <h1 className="mt-3 font-display text-[40px] leading-[1.05] text-cream">
        {isSignup ? 'Confirm your email.' : 'Verify it’s you.'}
      </h1>
      <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
        {isSignup ? 'We sent a six-digit code to ' : 'Enter the six-digit code we sent to '}
        <span className="text-cream">{pendingOtp.email}</span>
        {isSignup
          ? ' to activate your account.'
          : isReset
            ? ' to reset your password.'
            : ' to finish signing in.'}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-muted">
        <span className="flex items-center gap-1.5">
          <Clock3 className="h-3.5 w-3.5" />
          {expired ? 'Code expired' : `Code expires in ${countdown(expiresIn)}`}
        </span>
        <span className="h-1 w-1 rounded-full bg-muted/40" />
        <span>
          {pendingOtp.attemptsLeft} of 5 attempt{pendingOtp.attemptsLeft === 1 ? '' : 's'} left
        </span>
      </div>

      {error && (
        <div className="mt-4">
          <FormAlert>{error}</FormAlert>
        </div>
      )}
      {notice && (
        <p className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-3.5 py-2.5 text-[11.5px] text-emerald-200">
          <Check className="h-3.5 w-3.5 shrink-0" />
          {notice}
        </p>
      )}

      <div className="mt-5 flex gap-2 sm:gap-2.5" role="group" aria-label="Six-digit verification code">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => {
              inputs.current[index] = element
            }}
            value={digit}
            onChange={(event) => handleDigit(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={handlePaste}
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            autoFocus={index === 0}
            aria-label={`Digit ${index + 1} of ${LENGTH}`}
            disabled={busy || expired || lockedOut}
            className="field-input h-14 w-full px-0 text-center font-display text-[22px] tracking-[0.05em] disabled:opacity-40"
          />
        ))}
      </div>

      <button
        type="button"
        onClick={submit}
        disabled={busy || expired || lockedOut || !complete}
        className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cream text-[13.5px] font-medium text-ink transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Checking the code…
          </>
        ) : (
          <>
            Verify and continue <Check className="h-4 w-4" />
          </>
        )}
      </button>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={resend}
          disabled={
            busy ||
            resendIn > 0 ||
            pendingOtp.resendsLeft <= 0 ||
            lockedOut
          }
          className="flex items-center gap-1.5 text-[11.5px] text-muted transition hover:text-amber disabled:cursor-not-allowed disabled:text-muted/40"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
          {pendingOtp.resendsLeft <= 0
            ? 'No more codes'
            : resendIn > 0
              ? `Resend in ${Math.ceil(resendIn / 1000)}s`
              : 'Resend code'}
        </button>

        <button
          type="button"
          onClick={startOver}
          className="text-[11.5px] text-muted underline decoration-white/20 underline-offset-4 transition hover:text-cream"
        >
          {cancelLabel}
        </button>
      </div>

      {pendingOtp.demoCode && (
        <div className="mt-6 rounded-2xl border border-amber/20 bg-amber/[0.05] p-3.5">
          <div className="flex items-center gap-2 text-[9.5px] uppercase tracking-[0.2em] text-amber/80">
            <MailCheck className="h-3.5 w-3.5" /> Prototype inbox
          </div>
          <div className="mt-2 flex items-center justify-between gap-3">
            <p
              data-otp-demo
              className="font-mono text-[24px] tracking-[0.32em] text-cream"
            >
              {pendingOtp.demoCode}
            </p>
            <button
              type="button"
              onClick={copyCode}
              aria-label="Copy demo code"
              className="flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-[10.5px] text-muted transition hover:border-white/20 hover:text-cream"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="mt-2 text-[10.5px] leading-relaxed text-muted/70">
            This build has no mail service, so the code is shown here instead of being emailed. In
            production it is delivered only to {pendingOtp.email} and never displayed in the app.
          </p>
        </div>
      )}

      <p className="mt-5 flex items-start gap-2 text-[10.5px] leading-relaxed text-muted/60">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Codes are single-use, stored only as a salted hash, expire after five minutes and are limited
        to five attempts. Requesting a new code invalidates the previous one.
      </p>
    </div>
  )
}
