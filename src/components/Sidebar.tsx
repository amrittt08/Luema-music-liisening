import { NavLink, useNavigate } from 'react-router-dom'
import { Compass, Heart, House, LibraryBig, LogOut, Play, Radio } from 'lucide-react'
import { Logo } from './Logo'
import { Avatar } from './Avatar'
import { useAuth } from '../lib/auth'
import { usePlayer } from '../lib/player'
import { PLAYLISTS, trackById } from '../data/catalog'

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/explore', label: 'Explore', icon: Compass, end: false },
  { to: '/radio', label: 'Radio', icon: Radio, end: false },
  { to: '/library', label: 'Library', icon: LibraryBig, end: false },
  { to: '/liked', label: 'Liked sessions', icon: Heart, end: false },
]

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth()
  const { playTrack, stop } = usePlayer()
  const navigate = useNavigate()

  if (!user) return null

  const signOut = () => {
    stop()
    logout()
    onNavigate?.()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-full flex-col gap-6 px-4 py-6">
      <div className="px-1">
        <Logo onClick={onNavigate} />
      </div>

      <nav className="space-y-1" aria-label="Main">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] transition ${
                isActive
                  ? 'bg-white/[0.07] text-cream shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]'
                  : 'text-muted hover:bg-white/[0.04] hover:text-cream'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`h-[17px] w-[17px] ${isActive ? 'text-amber' : 'text-muted group-hover:text-cream'}`}
                  strokeWidth={1.7}
                />
                <span>{label}</span>
                {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar">
        <p className="px-3 pb-2 pt-2 text-[9.5px] uppercase tracking-[0.24em] text-muted/55">
          Playlists
        </p>
        <ul className="space-y-0.5">
          {PLAYLISTS.map((playlist) => {
            const [warm, cool] = playlist.hue
            return (
              <li key={playlist.id}>
                <button
                  type="button"
                  onClick={() => {
                    const first = trackById[playlist.trackIds[0]]
                    if (first) playTrack(first, playlist.trackIds)
                    onNavigate?.()
                  }}
                  className="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[12.5px] text-muted transition hover:bg-white/[0.04] hover:text-cream"
                >
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 text-cream/60 transition group-hover:text-cream"
                    style={{
                      backgroundImage: `linear-gradient(140deg, hsl(${warm} 55% 42% / 0.65), hsl(${cool} 48% 28% / 0.7))`,
                    }}
                  >
                    <Play className="h-2.5 w-2.5 opacity-0 transition group-hover:opacity-100" fill="currentColor" />
                  </span>
                  <span className="truncate">{playlist.title}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-2.5">
        <div className="flex items-center gap-2.5">
          <Avatar name={user.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] text-cream">{user.name}</p>
            <p className="truncate text-[11px] text-muted/80">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={signOut}
            aria-label="Sign out"
            title="Sign out"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-white/[0.06] hover:text-cream"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-white/[0.05] bg-[#0a080e]/85 backdrop-blur-xl md:block">
      <SidebarContent />
    </aside>
  )
}
