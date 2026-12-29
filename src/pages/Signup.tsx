import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AtSign, Loader2, Lock, UserRound } from 'lucide-react'
import { AuthShell } from '../components/auth/AuthShell'
import { Field, FormAlert } from '../components/auth/Field'
import { useAuth } from '../lib/auth'
import { passwordStrength } from '../lib/crypto'

type SignupErrors = {
  name?: string
  email?: string
  password?: string
  confirm?: string
  terms?: string
  form?: string
}

const STRENGTH_COLORS = ['bg-white/15', 'bg-red-400/70', 'bg-amber/60', 'bg-amber', 'bg-emerald-400/80']

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [terms, setTerms] = useState(false)
  const [errors, setErrors] = useState<SignupErrors>({})
  const [busy, setBusy] = useState(false)

  const strength = passwordStrength(password)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy) return

    const next: SignupErrors = {}
    if (name.trim().length < 2) next.name = 'Please enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      next.email = 'Enter a valid email address.'
    }
    if (password.length < 8) next.password = 'Use at least 8 characters.'
    if (confirm !== password) next.confirm = 'Passwords do not match.'
    if (!terms) next.terms = 'Please accept the terms to continue.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setBusy(true)
    const result = await signup(name, email, password)
    setBusy(false)

    if (result.ok) navigate('/', { replace: true })
    else setErrors({ form: result.message })
  }

  return (
    <AuthShell
      quote="Build a room that sounds like your own."
      attribution="Create your Lumen account"
    >
      <div className="mb-7">
        <p className="text-[10px] uppercase tracking-[0.28em] text-amber/80">New listener</p>
        <h1 className="mt-3 font-display text-[42px] leading-[1.05] text-cream">Make it yours.</h1>
        <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
          Create an account to keep your liked sessions, listening history, and late-night
          programmes across visits.
        </p>
      </div>

      {errors.form && <FormAlert>{errors.form}</FormAlert>}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field
          label="Name"
          value={name}
          onChange={setName}
          placeholder="Avery Sen"
          autoComplete="name"
          icon={UserRound}
          error={errors.name}
          autoFocus
          disabled={busy}
        />
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          autoComplete="email"
          icon={AtSign}
          error={errors.email}
          disabled={busy}
        />
        <div>
          <Field
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            icon={Lock}
            error={errors.password}
            hint={password ? strength.label : undefined}
            disabled={busy}
          />
          <div className="mt-2 flex gap-1.5" aria-hidden="true">
            {[0, 1, 2, 3].map((index) => (
              <span
                key={index}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  password && index < strength.score ? STRENGTH_COLORS[strength.score] : 'bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>
        <Field
          label="Confirm password"
          type="password"
          value={confirm}
          onChange={setConfirm}
          placeholder="Repeat your password"
          autoComplete="new-password"
          icon={Lock}
          error={errors.confirm}
          disabled={busy}
        />

        <div className="pt-1">
          <label className="flex cursor-pointer select-none items-start gap-2.5 text-[12px] leading-relaxed text-muted">
            <input
              type="checkbox"
              checked={terms}
              onChange={(event) => setTerms(event.target.checked)}
              style={{ accentColor: '#f0b27f' }}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/20 bg-white/[0.04]"
            />
            <span>
              I agree to the{' '}
              <span className="text-cream underline decoration-white/20 underline-offset-2">
                Terms of listening
              </span>{' '}
              and{' '}
              <span className="text-cream underline decoration-white/20 underline-offset-2">
                Privacy Policy
              </span>
              .
            </span>
          </label>
          {errors.terms && <p className="mt-1.5 text-[11.5px] text-red-300">{errors.terms}</p>}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cream text-[13.5px] font-medium text-ink transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-70"
        >
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Preparing your room…
            </>
          ) : (
            'Create account'
          )}
        </button>
      </form>

      <p className="mt-7 text-center text-[13px] text-muted">
        Already have an account?{' '}
        <Link
          to="/login"
          className="text-cream underline decoration-white/25 underline-offset-4 transition hover:text-amber hover:decoration-amber/50"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
