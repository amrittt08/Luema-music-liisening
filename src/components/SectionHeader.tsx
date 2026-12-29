import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

type SectionHeaderProps = {
  title: string
  subtitle?: string
  action?: { label: string; to: string }
  className?: string
}

export function SectionHeader({ title, subtitle, action, className = '' }: SectionHeaderProps) {
  return (
    <div className={`mb-4 flex items-end justify-between gap-4 ${className}`}>
      <div>
        <h2 className="font-display text-[26px] leading-tight text-cream sm:text-[30px]">{title}</h2>
        {subtitle && <p className="mt-1 text-[12px] text-muted">{subtitle}</p>}
      </div>
      {action && (
        <Link
          to={action.to}
          className="group flex shrink-0 items-center gap-1.5 text-[11.5px] uppercase tracking-[0.14em] text-muted transition hover:text-amber"
        >
          {action.label}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  )
}
