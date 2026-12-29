import { Link } from 'react-router-dom'
import { ArrowRight, Heart, History, ListMusic, Play } from 'lucide-react'
import { SessionCard } from '../components/SessionCard'
import { PlaylistCard } from '../components/PlaylistCard'
import { SectionHeader } from '../components/SectionHeader'
import { usePlayer } from '../lib/player'
import { PLAYLISTS, TRACKS, trackById } from '../data/catalog'

export default function Library() {
  const { likes, history, playTrack } = usePlayer()

  const likedTracks = likes.map((id) => trackById[id]).filter(Boolean)
  const recentTracks = history
    .map((id) => trackById[id])
    .filter((track): track is (typeof TRACKS)[number] => Boolean(track))
    .slice(0, 8)

  const playLiked = () => {
    const first = likedTracks[0]
    if (first) playTrack(first, likes)
  }

  return (
    <div className="space-y-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-amber/80">Library</p>
          <h1 className="mt-2 font-display text-[38px] leading-[1.05] text-cream sm:text-[46px]">
            Everything you’ve kept.
          </h1>
          <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted">
            Saved sessions and recent listening, stored against this account on this device.
          </p>
        </div>
        {likedTracks.length > 0 && (
          <button
            type="button"
            onClick={playLiked}
            className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 text-[12px] text-cream transition hover:border-amber/40 hover:bg-amber/10"
          >
            <Play className="h-3.5 w-3.5" fill="currentColor" /> Play liked sessions
          </button>
        )}
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="surface flex items-center gap-4 rounded-2xl px-5 py-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-amber/10 text-amber">
            <Heart className="h-4 w-4" />
          </span>
          <div>
            <p className="font-display text-[26px] leading-none text-cream">{likedTracks.length}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-muted/70">
              Liked sessions
            </p>
          </div>
        </div>
        <div className="surface flex items-center gap-4 rounded-2xl px-5 py-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-muted">
            <History className="h-4 w-4" />
          </span>
          <div>
            <p className="font-display text-[26px] leading-none text-cream">{history.length}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-muted/70">
              Sessions played
            </p>
          </div>
        </div>
        <div className="surface flex items-center gap-4 rounded-2xl px-5 py-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-muted">
            <ListMusic className="h-4 w-4" />
          </span>
          <div>
            <p className="font-display text-[26px] leading-none text-cream">{PLAYLISTS.length}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-muted/70">
              Curated mixes
            </p>
          </div>
        </div>
      </div>

      <section>
        <SectionHeader
          title="Recently played"
          subtitle={recentTracks.length > 0 ? 'Your last few visits to the room' : 'Nothing played yet'}
          action={recentTracks.length > 0 ? { label: 'Explore', to: '/explore' } : undefined}
        />
        {recentTracks.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 xl:grid-cols-4">
            {recentTracks.map((track) => (
              <SessionCard key={track.id} track={track} contextIds={recentTracks.map((item) => item.id)} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-start rounded-2xl border border-dashed border-white/[0.1] bg-white/[0.015] px-6 py-10">
            <p className="font-display text-[22px] text-cream">The room is quiet.</p>
            <p className="mt-1 max-w-md text-[12.5px] leading-relaxed text-muted">
              Play any session and it will appear here, ready to be picked up again.
            </p>
            <Link
              to="/explore"
              className="mt-4 flex items-center gap-2 rounded-full border border-white/12 px-4 py-2 text-[12px] text-cream transition hover:border-amber/40 hover:bg-amber/10"
            >
              Find a session <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </section>

      <section>
        <SectionHeader
          title="Your liked sessions"
          subtitle={
            likedTracks.length > 0
              ? `${likedTracks.length} saved to this account`
              : 'Tap the heart on any session to keep it'
          }
          action={likedTracks.length > 0 ? { label: 'See all', to: '/liked' } : undefined}
        />
        {likedTracks.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 xl:grid-cols-4">
            {likedTracks.slice(0, 4).map((track) => (
              <SessionCard key={track.id} track={track} contextIds={likes} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-white/[0.06] bg-white/[0.015] px-5 py-6 text-[12.5px] text-muted">
            No favourites yet. Press <span className="text-cream">L</span> while something is
            playing, or tap the heart on a session.
          </p>
        )}
      </section>

      <section>
        <SectionHeader
          title="Curated mixes"
          subtitle="Sequences built by the Lumen curators"
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {PLAYLISTS.map((playlist) => (
            <PlaylistCard key={playlist.id} playlist={playlist} />
          ))}
        </div>
      </section>
    </div>
  )
}
