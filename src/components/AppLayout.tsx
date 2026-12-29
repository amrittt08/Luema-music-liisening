import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Sidebar, SidebarContent } from './Sidebar'
import { Topbar } from './Topbar'
import { PlayerBar } from './PlayerBar'
import { usePlayer } from '../lib/player'

export default function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const location = useLocation()
  const { current, progress, toggle, seek, toggleMute, toggleLike } = usePlayer()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [location.pathname, location.search])

  // Keep the shortcut handler stable instead of re-binding it on every tick.
  const shortcutState = useRef({ current, progress, toggle, seek, toggleMute, toggleLike })
  useEffect(() => {
    shortcutState.current = { current, progress, toggle, seek, toggleMute, toggleLike }
  }, [current, progress, toggle, seek, toggleMute, toggleLike])

  // Global shortcuts: space to play/pause, arrows to scrub, M to mute, L to like.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return

      const state = shortcutState.current
      if (event.code === 'Space') {
        event.preventDefault()
        state.toggle()
      } else if (event.key === 'ArrowRight' && state.current) {
        event.preventDefault()
        state.seek(Math.min(state.current.duration, state.progress + 10))
      } else if (event.key === 'ArrowLeft' && state.current) {
        event.preventDefault()
        state.seek(Math.max(0, state.progress - 10))
      } else if (event.key.toLowerCase() === 'm') {
        state.toggleMute()
      } else if (event.key.toLowerCase() === 'l' && state.current) {
        state.toggleLike(state.current.id)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="min-h-screen">
      <Sidebar />

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              key="scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            />
            <motion.aside
              key="drawer"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 w-[282px] border-r border-white/10 bg-[#0a080e] md:hidden"
            >
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation"
                className="absolute right-3 top-5 z-10 grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-white/[0.06] hover:text-cream"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent onNavigate={() => setDrawerOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="md:pl-[264px]">
        <Topbar onMenu={() => setDrawerOpen(true)} />
        <main className="mx-auto w-full max-w-[1500px] px-4 pb-[190px] pt-6 sm:px-6 md:px-8 md:pb-[170px] lg:pt-8">
          <Outlet />
        </main>
      </div>

      <PlayerBar />
    </div>
  )
}
