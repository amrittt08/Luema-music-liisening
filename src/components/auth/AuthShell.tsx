import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../Logo'

type AuthShellProps = {
  children: ReactNode
  quote?: string
  attribution?: string
}

export function AuthShell({
  children,
  quote = 'Some rooms are best entered after dark.',
  attribution = 'Lumen — Listening Room',
}: AuthShellProps) {
  return (
    <div className="relative min-h-screen lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden lg:block">
        <img
          src="/login.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/35 to-ink" />
        <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_20%_10%,rgba(240,178,127,0.16),transparent_70%)]" />

        <div className="relative flex h-full flex-col justify-between p-11 xl:p-14">
          <Logo />

          <div className="max-w-[430px] animate-fade-up">
            <p className="font-display text-[34px] leading-[1.18] text-cream xl:text-[38px]">
              “{quote}”
            </p>
            <p className="mt-5 text-[10px] uppercase tracking-[0.26em] text-muted">{attribution}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-3 text-[11px] text-muted/80">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-amber animate-pulse-soft" />
              Live generative audio
            </span>
            <span>14 curated sessions</span>
            <span>No ads, ever</span>
          </div>
        </div>
      </aside>

      <main className="relative flex min-h-screen flex-col">
        <div className="flex items-center justify-between px-5 pt-6 sm:px-8 lg:px-10">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link
            to="/login"
            className="ml-auto text-[11px] uppercase tracking-[0.16em] text-muted transition hover:text-cream"
          >
            Member access
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[428px] animate-fade-up">{children}</div>
        </div>

        <p className="px-5 pb-6 text-center text-[10.5px] leading-relaxed text-muted/50">
          Sessions are synthesised in your browser. Accounts stay on this device.
        </p>
      </main>
    </div>
  )
}
