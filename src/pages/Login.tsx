import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, AtSign, Loader2, Lock, ShieldCheck, Sparkles } from 'lucide-react'
import { AuthShell } from '../components/auth/AuthShell'
import { Field, FormAlert } from '../components/auth/Field'
import { OtpChallenge } from '../components/auth/OtpChallenge'
import { DEMO_EMAIL, DEMO_PASSWORD, useAuth } from '../lib/auth'

type LoginErrors = {
  email?: string
  password?: string
  form?: string
}

type FromState = {
  from?: { pathname: string; search?: string }
}

export default function Login() {
  const { login, pendingOtp } = useAuth()
  const location = useLocation()

  const from = (location.state as FromState | null)?.from
  const redirectTo = from ? `${from.pathname}${from.search ?? ''}` : '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState<LoginErrors>({})
  const [busy, setBusy] = useState<'form' | 'demo' | null>(null)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy) return

    const next: LoginErrors = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      next.email = 'Enter a valid email address.'
    }
    if (!password) next.password = 'Enter your password.'
    setErrors(next)
    if (next.email || next.password) return

    setBusy('form')
    const result = await login(email, password, remember)
    setBusy(null)

    // A successful password check opens the one-time-code step; the session is
    // only issued after verifyOtp succeeds.
    if (!result.ok) setErrors({ form: result.message })
  }

  const handleDemo = async () => {
    if (busy) return
    setBusy('demo')
    setErrors({})
    const result = await login(DEMO_EMAIL, DEMO_PASSWORD, true)
    setBusy(null)

    if (!result.ok) setErrors({ form: result.message })
  }

  const awaitingOtp = pendingOtp?.purpose === 'login'

  return (
    <AuthShell>
      {awaitingOtp ? (
        <OtpChallenge redirectTo={redirectTo} />
      ) : (
        <>
          <div className="mb-7">
            <p className="text-[10px] uppercase tracking-[0.28em] text-amber/80">Member access</p>
            <h1 className="mt-3 font-display text-[42px] leading-[1.05] text-cream">Welcome back.</h1>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
              Sign in to return to your listening room. We’ll confirm it’s you with a six-digit code
              sent to your email.
            </p>
          </div>

          <div className="mb-6 rounded-2xl border border-amber/20 bg-amber/[0.05] p-3.5">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-amber/15 text-amber">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] text-cream/90">Trying the room before joining?</p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">
                  Demo account: <span className="text-cream/80">{DEMO_EMAIL}</span> ·{' '}
                  <span className="text-cream/80">{DEMO_PASSWORD}</span> — the code appears on the
                  next screen.
                </p>
              </div>
            </div>
          </div>

          {errors.form && <FormAlert>{errors.form}</FormAlert>}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Field
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
              autoComplete="email"
              icon={AtSign}
              error={errors.email}
              autoFocus
              disabled={busy !== null}
            />
            <Field
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              placeholder="Enter your password"
              autoComplete="current-password"
              icon={Lock}
              error={errors.password}
              disabled={busy !== null}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="flex cursor-pointer select-none items-center gap-2 text-[12.5px] text-muted">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  style={{ accentColor: '#f0b27f' }}
                  className="h-4 w-4 rounded border-white/20 bg-white/[0.04]"
                />
                Keep me signed in
              </label>
              <Link
                to="/forgot-password"
                className="text-[12.5px] text-muted underline-offset-4 transition hover:text-amber hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={busy !== null}
              className="mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cream text-[13.5px] font-medium text-ink transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              {busy === 'form' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Checking credentials…
                </>
              ) : (
                <>
                  Continue securely <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/[0.08]" />
            <span className="text-[9.5px] uppercase tracking-[0.22em] text-muted/50">or</span>
            <div className="h-px flex-1 bg-white/[0.08]" />
          </div>

          <button
            type="button"
            onClick={handleDemo}
            disabled={busy !== null}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.025] text-[13px] text-cream transition hover:border-amber/35 hover:bg-white/[0.05] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy === 'demo' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Opening the demo session…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-amber" /> Continue with the demo account
              </>
            )}
          </button>

          <p className="mt-7 flex items-center justify-center gap-2 text-[11px] text-muted/70">
            <ShieldCheck className="h-3.5 w-3.5 text-amber/70" />
            Two-step sign-in · hashed passwords · rate-limited attempts
          </p>

          <p className="mt-4 text-center text-[13px] text-muted">
            New to Lumen?{' '}
            <Link
              to="/signup"
              className="text-cream underline decoration-white/25 underline-offset-4 transition hover:text-amber hover:decoration-amber/50"
            >
              Create an account
            </Link>
          </p>

          <p className="mt-5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-[10.5px] leading-relaxed text-muted/60">
            Prototype: accounts live in this browser only. Passwords are salted and hashed with
            PBKDF2-SHA-256 (120k iterations); sign-in codes are hashed too and never persisted.
          </p>
        </>
      )}
    </AuthShell>
  )
}
