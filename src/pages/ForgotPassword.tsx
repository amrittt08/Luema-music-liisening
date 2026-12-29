import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, AtSign, Loader2, MailCheck } from 'lucide-react'
import { AuthShell } from '../components/auth/AuthShell'
import { Field } from '../components/auth/Field'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy) return

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Enter the email address you signed up with.')
      return
    }

    setError(undefined)
    setBusy(true)
    // No backend in this prototype — mimic the round trip to the mail service.
    await new Promise((resolve) => window.setTimeout(resolve, 900))
    setBusy(false)
    setSentTo(email.trim().toLowerCase())
  }

  return (
    <AuthShell
      quote="The room will still be warm when you return."
      attribution="Password recovery"
    >
      {sentTo ? (
        <div className="animate-fade-up">
          <span className="grid h-12 w-12 place-items-center rounded-full border border-amber/25 bg-amber/10 text-amber">
            <MailCheck className="h-5 w-5" />
          </span>
          <h1 className="mt-6 font-display text-[40px] leading-[1.05] text-cream">Check your inbox.</h1>
          <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
            If an account exists for <span className="text-cream">{sentTo}</span>, a reset link is on
            its way. The link stays valid for 30 minutes.
          </p>

          <div className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 text-[11.5px] leading-relaxed text-muted/75">
            This prototype has no mail service, so no email is actually sent. In a production build
            this step calls your backend, which emails a single-use token.
          </div>

          <div className="mt-7 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                setSentTo(null)
                setEmail('')
              }}
              className="flex h-11 w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-[13px] text-cream transition hover:border-amber/35 hover:bg-white/[0.05]"
            >
              Use a different email
            </button>
            <Link
              to="/login"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-cream text-[13px] font-medium text-ink transition hover:bg-white"
            >
              <ArrowLeft className="h-4 w-4" /> Back to sign in
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-7">
            <p className="text-[10px] uppercase tracking-[0.28em] text-amber/80">Password recovery</p>
            <h1 className="mt-3 font-display text-[40px] leading-[1.05] text-cream">
              Lost your key?
            </h1>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
              Enter your email and we’ll send a link to reset your password and get you back to the
              room.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Field
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
              autoComplete="email"
              icon={AtSign}
              error={error}
              autoFocus
              disabled={busy}
            />
            <button
              type="submit"
              disabled={busy}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cream text-[13.5px] font-medium text-ink transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Sending reset link…
                </>
              ) : (
                'Send reset link'
              )}
            </button>
          </form>

          <Link
            to="/login"
            className="mt-7 flex items-center justify-center gap-2 text-[13px] text-muted transition hover:text-cream"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
          </Link>
        </>
      )}
    </AuthShell>
  )
}
