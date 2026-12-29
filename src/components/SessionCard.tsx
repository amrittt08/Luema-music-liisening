import { Heart, Pause, Play } from 'lucide-react'
import { CoverArt } from './CoverArt'
import { Equalizer } from './Equalizer'
import { usePlayer } from '../lib/player'
import { formatLongDuration, type Track } from '../data/catalog'

type SessionCardProps = {
  track: Track
  contextIds?: string[]
  className?: string
}

export function SessionCard({ track, contextIds, className = '' }: SessionCardProps) {
  const { current, isPlaying, playTrack, toggle, isLiked, toggleLike } = usePlayer()

  const isCurrent = current?.id === track.id
  const isThisPlaying = isCurrent && isPlaying
  const liked = isLiked(track.id)

  const handlePlay = () => {
    if (isCurrent) toggle()
    else playTrack(track, contextIds)
  }

  return (
    <article className={`group relative ${className}`}>
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] transition duration-500 group-hover:border-white/[0.16] group-hover:shadow-[0_28px_70px_-38px_rgba(0,0,0,0.95)]">
        <CoverArt
          track={track}
          className="aspect-square w-full transition duration-700 group-hover:scale-[1.035]"
          glyphSize={40}
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />

        <button
          type="button"
          onClick={handlePlay}
          aria-label={isThisPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
          className="absolute inset-0 grid place-items-center"
        >
          <span
            className={`grid h-12 w-12 place-items-center rounded-full bg-cream text-ink shadow-[0_10px_30px_-8px_rgba(0,0,0,0.9)] transition duration-300 ${
              isThisPlaying
                ? 'scale-100 opacity-100'
                : 'scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-100'
            }`}
          >
            {isThisPlaying ? (
              <Pause className="h-4 w-4" fill="currentColor" />
            ) : (
              <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={() => toggleLike(track.id)}
          aria-label={liked ? `Remove ${track.title} from liked` : `Like ${track.title}`}
          aria-pressed={liked}
          className={`absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full bg-black/35 backdrop-blur transition ${
            liked
              ? 'text-amber opacity-100'
              : 'text-cream/80 opacity-0 hover:text-cream group-hover:opacity-100 focus-visible:opacity-100'
          }`}
        >
          <Heart className="h-4 w-4" fill={liked ? 'currentColor' : 'none'} />
        </button>

        {isCurrent && (
          <span className="absolute left-2.5 top-2.5 flex h-7 items-center gap-1.5 rounded-full bg-black/45 px-2.5 text-amber backdrop-blur">
            <Equalizer active={isPlaying} className="h-3" />
            <span className="text-[9px] uppercase tracking-[0.16em]">
              {isPlaying ? 'Playing' : 'Paused'}
            </span>
          </span>
        )}
      </div>

      <div className="mt-3 flex items-start justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <h3
            className={`truncate font-sans text-[15px] font-medium tracking-[-0.01em] ${
              isCurrent ? 'text-amber' : 'text-cream'
            }`}
          >
            {track.title}
          </h3>
          <p className="mt-0.5 truncate text-[13px] text-muted">{track.artist}</p>
        </div>
        <span className="shrink-0 pt-0.5 text-[11px] tabular-nums text-muted/60">
          {formatLongDuration(track.duration)}
        </span>
      </div>
    </article>
  )
}
