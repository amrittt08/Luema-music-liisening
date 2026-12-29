import { Link } from 'react-router-dom'

type LogoProps = {
  to?: string
  className?: string
  markOnly?: boolean
  onClick?: () => void
}

export function Logo({ to = '/', className = '', markOnly = false, onClick }: LogoProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label="Lumen home"
      className={`group inline-flex items-center gap-3 ${className}`}
    >
      <span className="relative grid h-9 w-9 place-items-center rounded-full border border-amber/25 bg-[radial-gradient(circle_at_30%_25%,rgba(240,178,127,0.35),rgba(240,178,127,0.04))]">
        <span className="absolute inset-[7px] rounded-full border border-amber/20" />
        <span className="h-1.5 w-1.5 rounded-full bg-amber shadow-[0_0_14px_3px_rgba(240,178,127,0.5)]" />
      </span>
      {!markOnly && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[23px] tracking-tight text-cream">Lumen</span>
          <span className="mt-1 text-[8.5px] uppercase tracking-[0.32em] text-muted/70">
            listening room
          </span>
        </span>
      )}
    </Link>
  )
}
