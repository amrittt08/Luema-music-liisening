import type { ReactNode } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './lib/auth'
import { PlayerProvider } from './lib/player'
import { RequireAuth, GuestOnly } from './components/ProtectedRoute'
import AppLayout from './components/AppLayout'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import Home from './pages/Home'
import Explore from './pages/Explore'
import Radio from './pages/Radio'
import Library from './pages/Library'
import Liked from './pages/Liked'
import Account from './pages/Account'
import NotFound from './pages/NotFound'

function PlayerForAccount({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  // Remounting on account change reloads that listener's likes and history and
  // tears down any audio from the previous session.
  return <PlayerProvider key={user?.id ?? 'anonymous'}>{children}</PlayerProvider>
}

export default function App() {
  return (
    <AuthProvider>
      <PlayerForAccount>
        <Routes>
          <Route
            path="/login"
            element={
              <GuestOnly>
                <Login />
              </GuestOnly>
            }
          />
          <Route
            path="/signup"
            element={
              <GuestOnly>
                <Signup />
              </GuestOnly>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <GuestOnly>
                <ForgotPassword />
              </GuestOnly>
            }
          />

          <Route
            element={
              <RequireAuth>
                <AppLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Home />} />
            <Route path="explore" element={<Explore />} />
            <Route path="radio" element={<Radio />} />
            <Route path="library" element={<Library />} />
            <Route path="liked" element={<Liked />} />
            <Route path="account" element={<Account />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </PlayerForAccount>
    </AuthProvider>
  )
}
