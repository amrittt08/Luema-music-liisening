import { Pause, Play, Radio as RadioIcon, Signal } from 'lucide-react'
import { CoverArt } from '../components/CoverArt'
import { Equalizer } from '../components/Equalizer'
import { usePlayer } from '../lib/player'
import { STATIONS, formatLongDuration, trackById } from '../data/catalog'

const STATION_TRACK_IDS = STATIONS.map((station) => station.trackId)

export default function Radio() {
  const { current, isPlaying, playTrack, toggle } = usePlayer()
  const featured = STATIONS[0]
  const featuredTrack = trackById[featured.trackId]
  const featuredActive = current?.id === featuredTrack.id
  const featuredPlaying = featuredActive && isPlaying

  const handleFeatured = () => {
    if (featuredActive) toggle()
    else playTrack(featuredTrack, STATION_TRACK_IDS)
  }

  return (
    <div className="space-y-9">
      <header className="max-w-2xl">
        <p className="text-[10px] uppercase tracking-[0.26em] text-amber/80">Radio</p>
        <h1 className="mt-2 font-display text-[38px] leading-[1.05] text-cream sm:text-[46px]">
          Never the same twice.
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          Four channels that compose themselves as you listen. No tracklist, no announcements — just
          a room that keeps breathing.
        </p>
      </header>

      <section
        className="relative overflow-hidden rounded-[28px] border border-white/[0.08]"
        style={{
          backgroundImage:
            'radial-gradient(120% 140% at 78% 20%, rgba(240,178,127,0.25), transparent 55%), radial-gradient(90% 120% at 10% 90%, rgba(124,88,166,0.28), transparent 60%), linear-gradient(140deg, #16111d, #0a080e)',
        }}
      >
        <div className="pointer-events-none absolute -right-16 top-1/2 hidden h-[340px] w-[340px] -translate-y-1/2 rotate-6 lg:block">
          <CoverArt
            track={featuredTrack}
            glyphSize={70}
            className="h-full w-full rounded-3xl border border-white/10 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.95)]"
          />
        </div>

        <div className="relative max-w-xl px-6 py-8 sm:px-10 sm:py-12">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-2 rounded-full border border-amber/25 bg-amber/10 px-3 py-1 text-[9.5px] uppercase tracking-[0.2em] text-amber">
              <Equalizer active={featuredPlaying} className="h-3" /> Now broadcasting
            </span>
            <span className="flex items-center gap-1.5 text-[10.5px] text-muted">
              <Signal className="h-3 w-3" /> {featured.listeners}
            </span>
          </div>

          <h2 className="mt-5 font-display text-[40px] leading-[1.02] text-cream sm:text-[52px]">
            {featured.name}
          </h2>
          <p className="mt-1.5 text-[12px] uppercase tracking-[0.16em] text-amber/80">
            {featured.tagline}
          </p>
          <p className="mt-3 max-w-md text-[13px] leading-relaxed text-muted">
            {featured.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleFeatured}
              className="flex h-12 items-center gap-2.5 rounded-full bg-cream px-6 text-[13px] font-medium text-ink transition hover:bg-white"
            >
              {featuredPlaying ? (
                <Pause className="h-4 w-4" fill="currentColor" />
              ) : (
                <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
              )}
              {featuredPlaying ? 'Pause stream' : 'Tune in'}
            </button>
            <span className="text-[11px] text-muted/70">
              Starts with “{featuredTrack.title}” · {formatLongDuration(featuredTrack.duration)}
            </span>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="font-display text-[26px] text-cream sm:text-[30px]">All channels</h2>
            <p className="mt-1 text-[12px] text-muted">Each channel leans on a different palette.</p>
          </div>
          <span className="hidden items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-muted/60 sm:flex">
            <RadioIcon className="h-3 w-3" /> Generated live
          </span>
        </div>

        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.015]">
          {STATIONS.map((station) => {
            const track = trackById[station.trackId]
            const active = current?.id === track.id
            const playing = active && isPlaying
            return (
              <div
                key={station.id}
                className={`flex items-center gap-4 px-4 py-4 transition sm:px-5 ${
                  active ? 'bg-white/[0.04]' : 'hover:bg-white/[0.025]'
                }`}
              >
                <CoverArt
                  track={track}
                  glyphSize={18}
                  className="h-12 w-12 shrink-0 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className={`truncate text-[14px] ${active ? 'text-amber' : 'text-cream'}`}>
                      {station.name}
                    </h3>
                    {active && <Equalizer active={playing} className="h-2.5 text-amber" />}
                  </div>
                  <p className="truncate text-[11.5px] text-muted">{station.tagline}</p>
                  <p className="mt-0.5 hidden truncate text-[11px] text-muted/60 sm:block">
                    {station.description}
                  </p>
                </div>
                <span className="hidden shrink-0 text-[11px] text-muted/70 md:block">
                  {station.listeners}
                </span>
                <button
                  type="button"
                  onClick={() => (active ? toggle() : playTrack(track, STATION_TRACK_IDS))}
                  aria-label={playing ? `Pause ${station.name}` : `Tune in to ${station.name}`}
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition ${
                    active
                      ? 'border-amber/40 bg-amber/15 text-amber'
                      : 'border-white/12 text-cream/80 hover:border-amber/40 hover:text-amber'
                  }`}
                >
                  {playing ? (
                    <Pause className="h-3.5 w-3.5" fill="currentColor" />
                  ) : (
                    <Play className="ml-0.5 h-3.5 w-3.5" fill="currentColor" />
                  )}
                </button>
              </div>
            )
          })}
        </div>
      </section>

      <p className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-[11px] leading-relaxed text-muted/60">
        Channels are synthesised with the Web Audio API — there is no stream to buffer and nothing to
        download. Volume and playback controls sit in the player bar.
      </p>
    </div>
  )
}
