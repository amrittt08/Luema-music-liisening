import { Heart, Music2, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from 'lucide-react'
import { CoverArt } from './CoverArt'
import { Waveform } from './Waveform'
import { Visualizer } from './Visualizer'
import { usePlayer } from '../lib/player'
import { formatDuration } from '../data/catalog'

export function PlayerBar() {
  const {
    current,
    isPlaying,
    progress,
    volume,
    muted,
    shuffle,
    repeat,
    toggle,
    next,
    prev,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    isLiked,
    toggleLike,
  } = usePlayer()

  const liked = current ? isLiked(current.id) : false
  const RepeatIcon = repeat === 'one' ? Repeat1 : Repeat
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2
  const ratio = current ? Math.min(1, progress / current.duration) : 0

  const activeToggle = (active: boolean) =>
    `grid h-8 w-8 place-items-center rounded-full transition ${
      active ? 'text-amber' : 'text-muted hover:text-cream'
    }`

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.06] bg-[#0a080d]/95 backdrop-blur-2xl">
      <div className="h-[2px] w-full bg-white/[0.08] md:hidden">
        <div
          className="h-full bg-amber/80 transition-[width] duration-200"
          style={{ width: `${ratio * 100}%` }}
        />
      </div>

      <div className="mx-auto flex h-[78px] max-w-[1600px] items-center gap-2 px-3 sm:gap-4 sm:px-5 md:h-[96px] md:px-7">
        {/* Now playing ------------------------------------------------- */}
        <div className="flex min-w-0 flex-1 items-center gap-3 md:w-[27%] md:max-w-[330px] md:flex-none">
          {current ? (
            <CoverArt
              track={current}
              glyphSize={16}
              className="h-11 w-11 shrink-0 rounded-xl border border-white/10 sm:h-12 sm:w-12"
            />
          ) : (
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-muted sm:h-12 sm:w-12">
              <Music2 className="h-4 w-4" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-cream">
              {current?.title ?? 'Nothing playing'}
            </p>
            <p className="mt-0.5 truncate text-[11.5px] text-muted">
              {current ? current.artist : 'Choose a session to begin'}
            </p>
          </div>

          {current && (
            <button
              type="button"
              onClick={() => toggleLike(current.id)}
              aria-label={liked ? 'Remove from liked sessions' : 'Like this session'}
              aria-pressed={liked}
              className={`hidden shrink-0 place-items-center rounded-full p-2 transition sm:grid ${
                liked ? 'text-amber' : 'text-muted hover:text-cream'
              }`}
            >
              <Heart className="h-4 w-4" fill={liked ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>

        {/* Transport --------------------------------------------------- */}
        <div className="flex flex-1 flex-col items-center gap-1 md:gap-2">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={toggleShuffle}
              aria-label="Shuffle"
              aria-pressed={shuffle}
              className={`${activeToggle(shuffle)} hidden md:grid`}
            >
              <Shuffle className="h-[15px] w-[15px]" />
            </button>

            <button
              type="button"
              onClick={prev}
              aria-label="Previous session"
              className="grid h-9 w-9 place-items-center rounded-full text-cream/80 transition hover:text-cream"
            >
              <SkipBack className="h-[17px] w-[17px]" fill="currentColor" />
            </button>

            <button
              type="button"
              onClick={toggle}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="grid h-10 w-10 place-items-center rounded-full bg-cream text-ink shadow-[0_6px_24px_-8px_rgba(244,238,229,0.5)] transition hover:scale-[1.06] active:scale-95"
            >
              {isPlaying ? (
                <Pause className="h-[15px] w-[15px]" fill="currentColor" />
              ) : (
                <Play className="ml-0.5 h-[15px] w-[15px]" fill="currentColor" />
              )}
            </button>

            <button
              type="button"
              onClick={next}
              aria-label="Next session"
              className="grid h-9 w-9 place-items-center rounded-full text-cream/80 transition hover:text-cream"
            >
              <SkipForward className="h-[17px] w-[17px]" fill="currentColor" />
            </button>

            <button
              type="button"
              onClick={cycleRepeat}
              aria-label={`Repeat: ${repeat}`}
              className={`${activeToggle(repeat !== 'off')} hidden md:grid`}
            >
              <RepeatIcon className="h-[15px] w-[15px]" />
            </button>
          </div>

          <div className="hidden w-full max-w-[560px] items-center gap-2.5 md:flex">
            <span className="w-9 text-right text-[10.5px] tabular-nums text-muted">
              {formatDuration(current ? progress : 0)}
            </span>
            <Waveform
              className="flex-1"
              seed={current?.id ?? 'idle-room'}
              progress={progress}
              duration={current?.duration ?? 0}
              onSeek={seek}
            />
            <span className="w-9 text-[10.5px] tabular-nums text-muted">
              {formatDuration(current?.duration ?? 0)}
            </span>
          </div>
        </div>

        {/* Output ------------------------------------------------------ */}
        <div className="hidden items-center justify-end gap-1.5 sm:flex md:w-[27%] md:max-w-[330px] md:shrink-0 lg:gap-2.5">
          <Visualizer className="hidden lg:flex" />
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            aria-pressed={muted}
            className="grid h-8 w-8 place-items-center rounded-full text-muted transition hover:text-cream"
          >
            <VolumeIcon className="h-[17px] w-[17px]" />
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            aria-label="Volume"
            className="w-20 xl:w-24"
          />
        </div>
      </div>
    </div>
  )
}
