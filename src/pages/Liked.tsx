import { Link } from 'react-router-dom'
import { ArrowRight, Heart, Play } from 'lucide-react'
import { SessionCard } from '../components/SessionCard'
import { usePlayer } from '../lib/player'
import { trackById } from '../data/catalog'

export default function Liked() {
  const { likes, playTrack } = usePlayer()
  const tracks = likes.map((id) => trackById[id]).filter(Boolean)

  const playAll = () => {
    const first = tracks[0]
    if (first) playTrack(first, likes)
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-amber/80">Collection</p>
          <h1 className="mt-2 font-display text-[38px] leading-[1.05] text-cream sm:text-[46px]">
            Liked sessions.
          </h1>
          <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted">
            {tracks.length > 0
              ? `${tracks.length} long-form ${tracks.length === 1 ? 'session' : 'sessions'} you asked to keep.`
              : 'Nothing kept yet — the room is full of possibilities.'}
          </p>
        </div>
        {tracks.length > 0 && (
          <button
            type="button"
            onClick={playAll}
            className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-cream px-5 text-[12.5px] font-medium text-ink transition hover:bg-white"
          >
            <Play className="h-3.5 w-3.5" fill="currentColor" /> Play all
          </button>
        )}
      </header>

      {tracks.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 xl:grid-cols-4">
          {tracks.map((track) => (
            <SessionCard key={track.id} track={track} contextIds={likes} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-white/[0.1] bg-white/[0.015] px-6 py-16 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-amber">
            <Heart className="h-6 w-6" />
          </span>
          <h2 className="mt-5 font-display text-[28px] text-cream">Save something for later.</h2>
          <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-muted">
            Tap the heart on a session — or press L while it plays — and it will wait for you here.
          </p>
          <Link
            to="/explore"
            className="mt-5 flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-[12px] text-cream transition hover:border-amber/40 hover:bg-amber/10"
          >
            Browse sessions <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  )
}
