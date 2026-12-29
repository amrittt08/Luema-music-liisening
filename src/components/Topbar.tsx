import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Menu, Search } from 'lucide-react'
import { Logo } from './Logo'
import { UserMenu } from './UserMenu'

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = query.trim()
    navigate(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore')
  }

  return (
    <header className="sticky top-0 z-30 flex h-[68px] items-center gap-3 border-b border-white/[0.05] bg-ink/75 px-4 backdrop-blur-xl sm:gap-4 sm:px-6 md:px-8">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open navigation"
        className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-cream transition hover:border-white/20 md:hidden"
      >
        <Menu className="h-4 w-4" />
      </button>

      <div className="md:hidden">
        <Logo />
      </div>

      <form onSubmit={onSubmit} className="relative hidden max-w-[380px] flex-1 sm:block">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/60" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search sessions, artists, moods"
          aria-label="Search the listening room"
          className="h-10 w-full rounded-full border border-white/[0.08] bg-white/[0.03] pl-10 pr-4 text-[13px] text-cream placeholder:text-muted/55 transition focus:border-amber/40 focus:bg-white/[0.05] focus:outline-none"
        />
      </form>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <span className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[9.5px] uppercase tracking-[0.2em] text-muted sm:flex">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber/60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber" />
          </span>
          Live
        </span>
        <UserMenu />
      </div>
    </header>
  )
}
