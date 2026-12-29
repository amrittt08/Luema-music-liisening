import { Play } from 'lucide-react'
import { usePlayer } from '../lib/player'
import { trackById, type Playlist } from '../data/catalog'

export function PlaylistCard({ playlist, className = '' }: { playlist: Playlist; className?: string }) {
  const { playTrack } = usePlayer()
  const [warm, cool] = playlist.hue

  const handlePlay = () => {
    const first = trackById[playlist.trackIds[0]]
    if (first) playTrack(first, playlist.trackIds)
  }

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border border-white/[0.07] p-5 transition duration-500 hover:border-white/20 ${className}`}
      style={{
        backgroundImage: `radial-gradient(130% 120% at 90% 0%, hsl(${warm} 62% 45% / 0.38), transparent 62%), radial-gradient(120% 120% at 0% 100%, hsl(${cool} 55% 38% / 0.35), transparent 60%), linear-gradient(150deg, #16121c, #0d0b11)`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'repeating-radial-gradient(circle at 88% 12%, transparent 0 18px, rgba(255,255,255,0.22) 18px 19px)',
        }}
      />

      <button
        type="button"
        onClick={handlePlay}
        aria-label={`Play playlist ${playlist.title}`}
        className="absolute inset-0 z-10"
      />

      <div className="pointer-events-none relative flex min-h-[152px] flex-col justify-between">
        <div className="flex items-start justify-between">
          <span className="rounded-full border border-white/15 bg-black/25 px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] text-cream/75 backdrop-blur">
            Playlist
          </span>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-cream text-ink opacity-0 transition duration-300 group-hover:opacity-100">
            <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
          </span>
        </div>

        <div className="mt-8">
          <h3 className="font-display text-[26px] leading-tight text-cream">{playlist.title}</h3>
          <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-muted/80">
            {playlist.subtitle}
          </p>
          <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-muted/75">
            {playlist.description}
          </p>
        </div>
      </div>
    </article>
  )
}
