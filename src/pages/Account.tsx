import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, KeyRound, Loader2, LogOut, ShieldAlert, UserRound } from 'lucide-react'
import { Avatar } from '../components/Avatar'
import { Field } from '../components/auth/Field'
import { useAuth } from '../lib/auth'
import { usePlayer } from '../lib/player'

type Status = { tone: 'success' | 'error'; message: string } | null

const CARD = 'rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:p-6'
const INPUT_CLASS = 'field-input'

export default function Account() {
  const { user, sessionInfo, updateName, changePassword, deleteAccount, logout } = useAuth()
  const { likes, history, stop } = usePlayer()
  const navigate = useNavigate()

  const [nameDraft, setNameDraft] = useState(user?.name ?? '')
  const [nameStatus, setNameStatus] = useState<Status>(null)
  const [nameBusy, setNameBusy] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [nextPassword, setNextPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordStatus, setPasswordStatus] = useState<Status>(null)
  const [passwordBusy, setPasswordBusy] = useState(false)

  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteStatus, setDeleteStatus] = useState<Status>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  if (!user) return null

  const joined = new Intl.DateTimeFormat('en-GB', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(user.createdAt))

  const sessionExpiry = sessionInfo
    ? new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(sessionInfo.expiresAt))
    : null

  const handleName = (event: FormEvent) => {
    event.preventDefault()
    if (nameBusy) return
    setNameBusy(true)
    const result = updateName(nameDraft)
    setNameBusy(false)
    setNameStatus(
      result.ok
        ? { tone: 'success', message: 'Display name updated.' }
        : { tone: 'error', message: result.message },
    )
  }

  const handlePassword = async (event: FormEvent) => {
    event.preventDefault()
    if (passwordBusy) return

    if (!currentPassword) {
      setPasswordStatus({ tone: 'error', message: 'Enter your current password.' })
      return
    }
    if (nextPassword.length < 8) {
      setPasswordStatus({ tone: 'error', message: 'New password needs at least 8 characters.' })
      return
    }
    if (nextPassword !== confirmPassword) {
      setPasswordStatus({ tone: 'error', message: 'New passwords do not match.' })
      return
    }

    setPasswordBusy(true)
    const result = await changePassword(currentPassword, nextPassword)
    setPasswordBusy(false)

    if (result.ok) {
      setCurrentPassword('')
      setNextPassword('')
      setConfirmPassword('')
      setPasswordStatus({ tone: 'success', message: 'Password changed. Use it next time you sign in.' })
    } else {
      setPasswordStatus({ tone: 'error', message: result.message })
    }
  }

  const handleDelete = async (event: FormEvent) => {
    event.preventDefault()
    if (deleteBusy) return
    setDeleteBusy(true)
    const result = await deleteAccount(deletePassword)
    setDeleteBusy(false)

    if (result.ok) {
      stop()
      navigate('/login', { replace: true })
    } else {
      setDeleteStatus({ tone: 'error', message: result.message })
    }
  }

  const signOut = () => {
    stop()
    logout()
    navigate('/login', { replace: true })
  }

  const statusClasses = (status: Status) =>
    status
      ? status.tone === 'success'
        ? 'border-emerald-400/25 bg-emerald-400/[0.07] text-emerald-200'
        : 'border-red-400/25 bg-red-400/[0.07] text-red-200'
      : ''

  const renderStatus = (status: Status) =>
    status ? (
      <p
        role="status"
        className={`mt-3 flex items-start gap-2 rounded-xl border px-3 py-2 text-[11.5px] leading-relaxed ${statusClasses(status)}`}
      >
        {status.tone === 'success' ? (
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        ) : (
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        )}
        {status.message}
      </p>
    ) : null

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <p className="text-[10px] uppercase tracking-[0.26em] text-amber/80">Account</p>
        <h1 className="mt-2 font-display text-[38px] leading-[1.05] text-cream sm:text-[46px]">
          Your room, your rules.
        </h1>
        <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted">
          Manage how you appear in the listening room and how this browser remembers you.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <section className={CARD}>
            <div className="flex items-center gap-2.5">
              <UserRound className="h-4 w-4 text-amber" />
              <h2 className="font-display text-[23px] leading-none text-cream">Profile</h2>
            </div>
            <p className="mt-2 text-[11.5px] text-muted">This is the name shown on your account.</p>

            <form onSubmit={handleName} aria-label="Profile" className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="account-name"
                  className="mb-1.5 block text-[12.5px] font-medium text-cream/85"
                >
                  Display name
                </label>
                <input
                  id="account-name"
                  value={nameDraft}
                  onChange={(event) => setNameDraft(event.target.value)}
                  className={INPUT_CLASS}
                  autoComplete="name"
                />
              </div>
              <div>
                <label
                  htmlFor="account-email"
                  className="mb-1.5 block text-[12.5px] font-medium text-cream/85"
                >
                  Email
                </label>
                <input
                  id="account-email"
                  value={user.email}
                  readOnly
                  className={`${INPUT_CLASS} cursor-not-allowed text-muted`}
                />
                <p className="mt-1.5 text-[10.5px] text-muted/60">
                  Email changes are disabled in this prototype.
                </p>
              </div>

              <button
                type="submit"
                disabled={nameBusy || nameDraft.trim() === user.name}
                className="flex h-10 items-center justify-center gap-2 rounded-xl bg-cream px-4 text-[12px] font-medium text-ink transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {nameBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                Save changes
              </button>
            </form>
            {renderStatus(nameStatus)}
          </section>

          <section className={CARD}>
            <div className="flex items-center gap-2.5">
              <KeyRound className="h-4 w-4 text-amber" />
              <h2 className="font-display text-[23px] leading-none text-cream">Password</h2>
            </div>
            <p className="mt-2 text-[11.5px] text-muted">
              Stored as a salted PBKDF2 hash — never in plain text.
            </p>

            <form onSubmit={handlePassword} aria-label="Change password" className="mt-5 space-y-4">
              <Field
                label="Current password"
                type="password"
                value={currentPassword}
                onChange={setCurrentPassword}
                autoComplete="current-password"
                disabled={passwordBusy}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="New password"
                  type="password"
                  value={nextPassword}
                  onChange={setNextPassword}
                  autoComplete="new-password"
                  hint="8+ characters"
                  disabled={passwordBusy}
                />
                <Field
                  label="Confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  autoComplete="new-password"
                  disabled={passwordBusy}
                />
              </div>
              <button
                type="submit"
                disabled={passwordBusy}
                className="flex h-10 items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 text-[12px] text-cream transition hover:border-amber/40 hover:bg-amber/10 disabled:opacity-60"
              >
                {passwordBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                Update password
              </button>
            </form>
            {renderStatus(passwordStatus)}
          </section>

          <section className="rounded-2xl border border-red-400/15 bg-red-400/[0.03] p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="h-4 w-4 text-red-300/90" />
              <h2 className="font-display text-[23px] leading-none text-cream">Danger zone</h2>
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
              Deleting your account removes the profile, liked sessions and listening history from
              this browser. This cannot be undone.
            </p>

            {confirmDelete ? (
              <form onSubmit={handleDelete} aria-label="Delete account" className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="delete-password"
                    className="mb-1.5 block text-[12px] text-cream/85"
                  >
                    Confirm with your password
                  </label>
                  <input
                    id="delete-password"
                    type="password"
                    value={deletePassword}
                    onChange={(event) => setDeletePassword(event.target.value)}
                    autoComplete="current-password"
                    className={INPUT_CLASS}
                  />
                </div>
                {renderStatus(deleteStatus)}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={deleteBusy}
                    className="flex h-10 items-center gap-2 rounded-xl bg-red-400/90 px-4 text-[12px] font-medium text-ink transition hover:bg-red-300 disabled:opacity-60"
                  >
                    {deleteBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                    Delete permanently
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDelete(false)
                      setDeletePassword('')
                      setDeleteStatus(null)
                    }}
                    className="h-10 rounded-xl border border-white/12 px-4 text-[12px] text-muted transition hover:text-cream"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="mt-4 h-10 rounded-xl border border-red-400/25 px-4 text-[12px] text-red-300/90 transition hover:bg-red-400/10"
              >
                Delete my account
              </button>
            )}
          </section>
        </div>

        {/* Summary ------------------------------------------------------ */}
        <div className="space-y-6">
          <section className={CARD}>
            <div className="flex items-center gap-4">
              <Avatar name={user.name} size="lg" />
              <div className="min-w-0">
                <p className="truncate font-display text-[26px] leading-tight text-cream">
                  {user.name}
                </p>
                <p className="truncate text-[11.5px] text-muted">{user.email}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-muted/60">
                  Member since {joined}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3">
                <p className="font-display text-[24px] leading-none text-cream">{likes.length}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-muted/60">Liked</p>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3">
                <p className="font-display text-[24px] leading-none text-cream">{history.length}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-muted/60">Played</p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3">
              <p className="text-[9.5px] uppercase tracking-[0.16em] text-muted/60">
                Current session
              </p>
              <p className="mt-1.5 text-[11.5px] text-cream/85">
                {sessionExpiry ? `Expires ${sessionExpiry}` : 'No active session'}
              </p>
              <p className="mt-0.5 text-[10.5px] text-muted/70">
                {sessionInfo?.remember
                  ? 'Remembered on this device for up to 30 days'
                  : 'Ends when this browser closes (12-hour cap)'}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[10.5px] text-emerald-300/80">
                <Check className="h-3 w-3" /> Verified with a one-time email code
              </p>
            </div>

            <button
              type="button"
              onClick={signOut}
              className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] text-[12px] text-cream transition hover:border-white/25 hover:bg-white/[0.06]"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </section>

          <section className={CARD}>
            <h2 className="font-display text-[21px] leading-tight text-cream">Where this lives</h2>
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
              This Lumen build has no server. Your account, hashed password, liked sessions and
              history are stored in this browser’s local storage. Signing out clears the session, but
              the account record stays until you delete it.
            </p>
            <ul className="mt-3 space-y-1.5 text-[11px] text-muted/70">
              <li>• Every sign-in needs a password plus a six-digit email code.</li>
              <li>• Codes: single-use, hashed at rest, 5-minute expiry, 5 attempts, resend limits.</li>
              <li>• Passwords: PBKDF2-SHA-256, 120,000 iterations, 16-byte salt.</li>
              <li>• Password changes rotate the session version, invalidating stale sessions.</li>
              <li>• Five wrong passwords lock sign-in for 60 seconds.</li>
              <li>• Audio: generated locally with the Web Audio API.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
