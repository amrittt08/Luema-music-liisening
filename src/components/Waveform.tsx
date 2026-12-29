import { useMemo, useRef } from 'react'

function makeBars(seed: string, count: number): number[] {
  let hash = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  const random = () => {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507)
    hash = Math.imul(hash ^ (hash >>> 13), 3266489909)
    hash ^= hash >>> 16
    return (hash >>> 0) / 4294967296
  }

  let value = 0.42
  return Array.from({ length: count }, (_, index) => {
    value = value * 0.55 + random() * 0.45
    const arc = Math.sin((index / count) * Math.PI) * 0.26
    return Math.max(0.12, Math.min(1, value * 0.78 + arc + 0.08))
  })
}

type WaveformProps = {
  seed: string
  progress: number
  duration: number
  onSeek: (seconds: number) => void
  className?: string
  bars?: number
}

export function Waveform({
  seed,
  progress,
  duration,
  onSeek,
  className = '',
  bars = 72,
}: WaveformProps) {
  const heights = useMemo(() => makeBars(seed, bars), [seed, bars])
  const containerRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const ratio = duration > 0 ? Math.min(1, Math.max(0, progress / duration)) : 0

  const seekTo = (clientX: number) => {
    const element = containerRef.current
    if (!element || duration <= 0) return
    const rect = element.getBoundingClientRect()
    const position = (clientX - rect.left) / rect.width
    onSeek(Math.min(1, Math.max(0, position)) * duration)
  }

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={duration > 0 ? 0 : -1}
      aria-label="Seek within session"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(progress)}
      aria-valuetext={`${Math.floor(progress / 60)} minutes ${Math.round(progress % 60)} seconds`}
      onPointerDown={(event) => {
        if (duration <= 0) return
        dragging.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
        seekTo(event.clientX)
      }}
      onPointerMove={(event) => {
        if (dragging.current) seekTo(event.clientX)
      }}
      onPointerUp={(event) => {
        dragging.current = false
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId)
        }
      }}
      onPointerCancel={() => {
        dragging.current = false
      }}
      onKeyDown={(event) => {
        if (duration <= 0) return
        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
          event.preventDefault()
          onSeek(Math.min(duration, progress + duration * 0.05))
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
          event.preventDefault()
          onSeek(Math.max(0, progress - duration * 0.05))
        } else if (event.key === 'Home') {
          event.preventDefault()
          onSeek(0)
        } else if (event.key === 'End') {
          event.preventDefault()
          onSeek(duration)
        }
      }}
      className={`group flex h-10 cursor-pointer touch-none items-center gap-[2px] ${className}`}
    >
      {heights.map((height, index) => {
        const played = index / heights.length <= ratio
        return (
          <span
            key={index}
            className={`w-full rounded-full transition-colors duration-150 ${
              played ? 'bg-amber/85' : 'bg-white/[0.16] group-hover:bg-white/[0.24]'
            }`}
            style={{ height: `${Math.round(height * 100)}%`, minWidth: 1.5 }}
          />
        )
      })}
    </div>
  )
}
