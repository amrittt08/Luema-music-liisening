import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Heart, LogOut, UserRound } from 'lucide-react'
import { Avatar } from './Avatar'
import { firstName, useAuth } from '../lib/auth'
import { usePlayer } from '../lib/player'

const ITEM_CLASS =
  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-muted transition hover:bg-white/[0.06] hover:text-cream'

export function UserMenu() {
  const { user, logout } = useAuth()
  const { stop } = usePlayer()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (!user) return null

  const signOut = () => {
    setOpen(false)
    stop()
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] p-1 pr-1.5 transition hover:border-white/20 sm:pr-2.5"
      >
        <Avatar name={user.name} size="sm" />
        <span className="hidden max-w-[110px] truncate text-[12.5px] text-cream sm:block">
          {firstName(user.name)}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="absolute right-0 top-[calc(100%+10px)] w-60 overflow-hidden rounded-2xl border border-white/10 bg-[#100d15] p-1.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]"
          >
            <div className="px-3 py-2.5">
              <p className="truncate text-[13px] text-cream">{user.name}</p>
              <p className="truncate text-[11.5px] text-muted">{user.email}</p>
            </div>
            <div className="my-1 h-px bg-white/[0.07]" />
            <Link role="menuitem" to="/account" onClick={() => setOpen(false)} className={ITEM_CLASS}>
              <UserRound className="h-4 w-4" /> Account settings
            </Link>
            <Link role="menuitem" to="/liked" onClick={() => setOpen(false)} className={ITEM_CLASS}>
              <Heart className="h-4 w-4" /> Liked sessions
            </Link>
            <div className="my-1 h-px bg-white/[0.07]" />
            <button
              type="button"
              role="menuitem"
              onClick={signOut}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-red-300/90 transition hover:bg-red-400/10"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
