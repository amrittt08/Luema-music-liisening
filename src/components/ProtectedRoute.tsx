import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { Splash } from './Splash'

/** Blocks the listening room until a session is restored or a login happens. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <Splash />
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return <>{children}</>
}

/** Keeps signed-in listeners out of the login/signup screens. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { user, status } = useAuth()
  if (status === 'loading') return <Splash />
  if (user) return <Navigate to="/" replace />
  return <>{children}</>
}
