import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, AtSign, CheckCircle2, KeyRound, Loader2, Lock } from 'lucide-react'
import { AuthShell } from '../components/auth/AuthShell'
import { Field, FormAlert } from '../components/auth/Field'
import { OtpChallenge } from '../components/auth/OtpChallenge'
import { useAuth } from '../lib/auth'
import { passwordStrength } from '../lib/crypto'

export default function ForgotPassword() {
  const {
    pendingOtp,
    passwordReset,
    requestPasswordReset,
    completePasswordReset,
    cancelPasswordReset,
  } = useAuth()

  const [email, setEmail] = useState('')
  const [requestError, setRequestError] = useState<string | null>(null)
  const [requesting, setRequesting] = useState(false)

  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [resetError, setResetError] = useState<string | null>(null)
  const [resetting, setResetting] = useState(false)
  const [done, setDone] = useState(false)

  const strength = passwordStrength(newPassword)
  const awaitingOtp = pendingOtp?.purpose === 'reset-password'

  const handleRequest = async (event: FormEvent) => {
    event.preventDefault()
    if (requesting) return

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setRequestError('Enter the email address you signed up with.')
      return
    }

    setRequestError(null)
    setRequesting(true)
    setDone(false)
    const result = await requestPasswordReset(email)
    setRequesting(false)

    if (!result.ok) setRequestError(result.message)
  }

  const handleReset = async (event: FormEvent) => {
    event.preventDefault()
    if (resetting) return

    if (newPassword.length < 8) {
      setResetError('Use at least 8 characters for your new password.')
      return
    }
    if (newPassword !== confirm) {
      setResetError('The two passwords do not match.')
      return
    }

    setResetError(null)
    setResetting(true)
    const result = await completePasswordReset(newPassword)
    setResetting(false)

    if (result.ok) {
      setDone(true)
      setNewPassword('')
      setConfirm('')
    } else {
      setResetError(result.message)
    }
  }

  const cancelReset = () => {
    cancelPasswordReset()
    setNewPassword('')
    setConfirm('')
    setResetError(null)
    setDone(false)
  }

  return (
    <AuthShell
      quote={done ? 'The room will still be warm when you return.' : 'A new key, and the room stays yours.'}
      attribution="Password recovery"
    >
      {done ? (
        <div className="animate-fade-up">
          <span className="grid h-12 w-12 place-items-center rounded-full border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <h1 className="mt-6 font-display text-[40px] leading-[1.05] text-cream">
            Password updated.
          </h1>
          <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
            Your new password is active and older sessions have been invalidated. Sign in with it —
            we’ll ask for a fresh one-time code.
          </p>

          <Link
            to="/login"
            className="mt-7 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-cream text-[13px] font-medium text-ink transition hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to sign in
          </Link>
        </div>
      ) : passwordReset ? (
        <div>
          <div className="mb-7">
            <p className="text-[10px] uppercase tracking-[0.28em] text-amber/80">Password recovery</p>
            <h1 className="mt-3 font-display text-[40px] leading-[1.05] text-cream">
              Choose a new password.
            </h1>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
              Your reset code was verified for{' '}
              <span className="text-cream">{passwordReset.email}</span>. Set a new password to finish
              — every other session will be signed out.
            </p>
          </div>

          {resetError && <FormAlert>{resetError}</FormAlert>}

          <form onSubmit={handleReset} noValidate className="space-y-4" aria-label="Set a new password">
            <div>
              <Field
                label="New password"
                type="password"
                value={newPassword}
                onChange={setNewPassword}
                placeholder="8+ characters, hard to guess"
                autoComplete="new-password"
                icon={Lock}
                hint={newPassword ? strength.label : undefined}
                autoFocus
                disabled={resetting}
              />
              <div className="mt-2 flex gap-1.5" aria-hidden="true">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      newPassword && index < strength.score
                        ? 'bg-amber'
                        : 'bg-white/10'
                    }`}
                  />
                ))}
              </div>
            </div>
            <Field
              label="Confirm new password"
              type="password"
              value={confirm}
              onChange={setConfirm}
              placeholder="Repeat your new password"
              autoComplete="new-password"
              icon={Lock}
              disabled={resetting}
            />

            <button
              type="submit"
              disabled={resetting}
              className="mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cream text-[13.5px] font-medium text-ink transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              {resetting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Updating password…
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" /> Update password
                </>
              )}
            </button>
          </form>

          <button
            type="button"
            onClick={cancelReset}
            className="mt-5 flex w-full items-center justify-center gap-2 text-[12px] text-muted transition hover:text-cream"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Cancel and start over
          </button>
        </div>
      ) : awaitingOtp ? (
        <OtpChallenge onVerified={() => undefined} cancelLabel="Use a different email" />
      ) : (
        <>
          <div className="mb-7">
            <p className="text-[10px] uppercase tracking-[0.28em] text-amber/80">Password recovery</p>
            <h1 className="mt-3 font-display text-[40px] leading-[1.05] text-cream">
              Lost your key?
            </h1>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
              Enter your email and we’ll send a six-digit code. Verifying it lets you set a new
              password — no link required.
            </p>
          </div>

          {requestError && <FormAlert>{requestError}</FormAlert>}

          <form onSubmit={handleRequest} noValidate className="space-y-4" aria-label="Request a reset code">
            <Field
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
              autoComplete="email"
              icon={AtSign}
              autoFocus
              disabled={requesting}
            />
            <button
              type="submit"
              disabled={requesting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cream text-[13.5px] font-medium text-ink transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              {requesting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Generating a code…
                </>
              ) : (
                'Send reset code'
              )}
            </button>
          </form>

          <p className="mt-4 text-[10.5px] leading-relaxed text-muted/60">
            For privacy, the same confirmation and code step appear whether or not an address is
            registered. Codes expire after five minutes and allow five attempts.
          </p>

          <Link
            to="/login"
            className="mt-6 flex items-center justify-center gap-2 text-[13px] text-muted transition hover:text-cream"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
          </Link>
        </>
      )}
    </AuthShell>
  )
}
