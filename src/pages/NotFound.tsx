import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center px-4 text-center">
      <div>
        <p className="text-[10px] uppercase tracking-[0.3em] text-amber/70">404</p>
        <h1 className="mt-3 font-display text-[44px] leading-[1.05] text-cream sm:text-[56px]">
          This room is empty.
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-[13px] leading-relaxed text-muted">
          The page you were looking for has been rewired. Head back to the listening room and pick a
          session.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-cream px-5 text-[12.5px] font-medium text-ink transition hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to the room
        </Link>
      </div>
    </div>
  )
}
