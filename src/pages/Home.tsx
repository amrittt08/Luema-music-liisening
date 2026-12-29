import { Link } from 'react-router-dom'
import { ArrowRight, Heart, Pause, Play, Radio as RadioIcon } from 'lucide-react'
import { SessionCard } from '../components/SessionCard'
import { PlaylistCard } from '../components/PlaylistCard'
import { SectionHeader } from '../components/SectionHeader'
import { CoverArt } from '../components/CoverArt'
import { Equalizer } from '../components/Equalizer'
import { usePlayer } from '../lib/player'
import { firstName, useAuth } from '../lib/auth'
import {
  PLAYLISTS,
  STATIONS,
  TRACKS,
  formatLongDuration,
  trackById,
} from '../data/catalog'

const ALL_TRACK_IDS = TRACKS.map((track) => track.id)

function greetingForHour(hour: number): string {
  if (hour < 5) return 'Still awake'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function Home() {
  const { user } = useAuth()
  const {
    current,
    isPlaying,
    progress,
    history,
    playTrack,
    toggle,
    isLiked,
    toggleLike,
  } = usePlayer()

  const featured = TRACKS[0]
  const featuredPlaying = current?.id === featured.id && isPlaying
  const featuredLiked = isLiked(featured.id)
  const recent = history
    .map((id) => trackById[id])
    .filter((track): track is (typeof TRACKS)[number] => Boolean(track))
    .slice(0, 6)

  const now = new Date()
  const dateLabel = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now)

  const station = STATIONS[0]

  const handlePlayFeatured = () => {
    if (current?.id === featured.id) toggle()
    else playTrack(featured, ALL_TRACK_IDS)
  }

  return (
    <div className="space-y-11">
      <header className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-muted/70">{dateLabel}</p>
          <h1 className="mt-2 font-display text-[36px] leading-[1.05] text-cream sm:text-[44px]">
            {greetingForHour(now.getHours())}, {user ? firstName(user.name) : 'listener'}.
          </h1>
          <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted">
            Settle into tonight’s frequencies. Every session here is generated live in your browser.
          </p>
        </div>
        <span className="mt-1 hidden items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-3.5 py-1.5 text-[9.5px] uppercase tracking-[0.18em] text-muted sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-amber animate-pulse-soft" />
          Night programme
        </span>
      </header>

      {/* Featured ------------------------------------------------------ */}
      <section className="relative overflow-hidden rounded-[28px] border border-white/[0.08]">
        <img
          src="/hero.jpg"
          alt="A dim listening room with a walnut console, turntable and warm light"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/25" />

        <div className="relative flex flex-col gap-6 px-6 py-8 sm:px-10 sm:py-12 lg:min-h-[440px] lg:max-w-[660px] lg:justify-center lg:py-16">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-2 rounded-full border border-amber/25 bg-amber/10 px-3 py-1 text-[9.5px] uppercase tracking-[0.2em] text-amber">
              <Equalizer active={featuredPlaying} className="h-3" /> Featured tonight
            </span>
            <span className="rounded-full border border-white/[0.1] bg-black/20 px-3 py-1 text-[9.5px] uppercase tracking-[0.2em] text-cream/70">
              Ambient · Generative
            </span>
          </div>

          <div>
            <h2 className="font-display text-[38px] leading-[1.02] text-cream sm:text-[54px]">
              {featured.title}
            </h2>
            <p className="mt-2 text-[13px] text-cream/70">
              {featured.artist} — <span className="text-muted">{featured.collection}</span>
            </p>
            <p className="mt-4 max-w-md text-[13px] leading-relaxed text-muted">
              {featured.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] uppercase tracking-[0.15em] text-muted/80">
            <span>{formatLongDuration(featured.duration)}</span>
            <span className="h-1 w-1 rounded-full bg-muted/40" />
            <span>{featured.plays} plays</span>
            <span className="h-1 w-1 rounded-full bg-muted/40" />
            <span>{featured.curator}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePlayFeatured}
              className="flex h-12 items-center gap-2.5 rounded-full bg-cream px-6 text-[13px] font-medium text-ink transition hover:bg-white"
            >
              {featuredPlaying ? (
                <Pause className="h-4 w-4" fill="currentColor" />
              ) : (
                <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
              )}
              {featuredPlaying ? 'Pause session' : 'Play session'}
            </button>
            <button
              type="button"
              onClick={() => toggleLike(featured.id)}
              aria-label={featuredLiked ? 'Remove from liked sessions' : 'Save this session'}
              aria-pressed={featuredLiked}
              className={`grid h-12 w-12 place-items-center rounded-full border backdrop-blur transition ${
                featuredLiked
                  ? 'border-amber/40 bg-amber/15 text-amber'
                  : 'border-white/[0.15] bg-black/25 text-cream hover:border-white/30'
              }`}
            >
              <Heart className="h-4 w-4" fill={featuredLiked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </section>

      {/* Continue ------------------------------------------------------ */}
      {recent.length > 0 && (
        <section>
          <SectionHeader
            title="Continue listening"
            subtitle="Picked up where you left off"
            action={{ label: 'Library', to: '/library' }}
          />
          <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            {recent.map((track) => {
              const active = current?.id === track.id
              const playing = active && isPlaying
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => (active ? toggle() : playTrack(track, recent.map((item) => item.id)))}
                  className="group flex min-w-[272px] max-w-[310px] flex-1 snap-start items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-2.5 pr-4 text-left transition hover:border-white/15 hover:bg-white/[0.045]"
                >
                  <CoverArt
                    track={track}
                    glyphSize={18}
                    className="h-14 w-14 shrink-0 rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-[13px] ${active ? 'text-amber' : 'text-cream'}`}>
                      {track.title}
                    </p>
                    <p className="truncate text-[11.5px] text-muted">{track.artist}</p>
                    <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full bg-amber/70"
                        style={{
                          width: active ? `${Math.min(100, (progress / track.duration) * 100)}%` : '0%',
                        }}
                      />
                    </div>
                  </div>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/10 text-cream/70 transition group-hover:border-amber/40 group-hover:text-amber">
                    {playing ? (
                      <Pause className="h-3 w-3" fill="currentColor" />
                    ) : (
                      <Play className="ml-0.5 h-3 w-3" fill="currentColor" />
                    )}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* Sessions ------------------------------------------------------ */}
      <section>
        <SectionHeader
          title="Tonight’s frequencies"
          subtitle="Long-form sessions for the small hours"
          action={{ label: 'Explore all', to: '/explore' }}
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
          {TRACKS.slice(0, 8).map((track) => (
            <SessionCard key={track.id} track={track} contextIds={ALL_TRACK_IDS} />
          ))}
        </div>
      </section>

      {/* Playlists ----------------------------------------------------- */}
      <section>
        <SectionHeader
          title="Curated mixes"
          subtitle="Sequenced by the Lumen curators"
          action={{ label: 'Library', to: '/library' }}
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {PLAYLISTS.slice(0, 3).map((playlist) => (
            <PlaylistCard key={playlist.id} playlist={playlist} />
          ))}
        </div>
      </section>

      {/* Radio --------------------------------------------------------- */}
      <section>
        <Link
          to="/radio"
          className="group relative flex flex-col justify-between gap-6 overflow-hidden rounded-3xl border border-white/[0.07] p-6 transition hover:border-white/15 sm:flex-row sm:items-center sm:p-8"
          style={{
            backgroundImage:
              'radial-gradient(120% 140% at 85% 20%, rgba(240,178,127,0.22), transparent 55%), radial-gradient(100% 120% at 10% 100%, rgba(124,88,166,0.25), transparent 60%), linear-gradient(140deg, #15111b, #0b090f)',
          }}
        >
          <div className="relative flex items-center gap-5">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-white/10 bg-black/30 text-amber">
              <RadioIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-[9.5px] uppercase tracking-[0.22em] text-amber/80">
                {station.tagline}
              </p>
              <h3 className="mt-1 font-display text-[28px] leading-tight text-cream">
                {station.name}
              </h3>
              <p className="mt-1 max-w-sm text-[12.5px] text-muted">{station.description}</p>
            </div>
          </div>
          <div className="relative flex items-center gap-4 sm:flex-col sm:items-end">
            <span className="flex items-center gap-2 text-[11px] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-amber animate-pulse-soft" />
              {station.listeners}
            </span>
            <span className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[11.5px] text-cream transition group-hover:border-amber/40 group-hover:bg-amber/10">
              Open radio <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>
      </section>
    </div>
  )
}
