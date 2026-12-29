import type { CSSProperties } from 'react'
import {
  AudioWaveform,
  CloudRain,
  Music2,
  Orbit,
  Sparkles,
  Wind,
  type LucideIcon,
} from 'lucide-react'
import type { Category, Track } from '../data/catalog'

const GLYPHS: Record<Category, LucideIcon> = {
  Ambient: Wind,
  Drone: Orbit,
  Piano: Music2,
  Field: CloudRain,
  Noise: AudioWaveform,
  Choral: Sparkles,
}

type CoverArtProps = {
  track: Track
  className?: string
  glyphSize?: number
}

/**
 * Sessions get their artwork from the catalogue's hue pair instead of bitmap
 * assets: three procedural treatments keep the grid varied but cohesive.
 */
export function CoverArt({ track, className = '', glyphSize = 36 }: CoverArtProps) {
  const [warm, cool] = track.hue

  const style: CSSProperties = {
    backgroundImage: [
      `radial-gradient(120% 110% at 18% 12%, hsl(${warm} 74% 64% / 0.92), transparent 58%)`,
      `radial-gradient(115% 115% at 88% 92%, hsl(${cool} 62% 48% / 0.9), transparent 62%)`,
      `linear-gradient(155deg, hsl(${cool} 30% 14%), hsl(${warm} 26% 7%))`,
    ].join(','),
  }

  const Glyph = GLYPHS[track.category]

  return (
    <div className={`grain relative isolate overflow-hidden ${className}`} style={style}>
      {track.art === 1 && (
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'repeating-radial-gradient(circle at 72% 34%, transparent 0 13px, rgba(255,255,255,0.32) 13px 14px)',
          }}
        />
      )}
      {track.art === 2 && (
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'repeating-linear-gradient(115deg, rgba(255,255,255,0.34) 0 1px, transparent 1px 12px)',
          }}
        />
      )}
      {track.art === 3 && (
        <>
          <div className="absolute left-[-22%] top-[26%] h-[128%] w-[128%] rounded-full border border-white/20" />
          <div className="absolute left-[8%] top-[46%] h-[78%] w-[78%] rounded-full border border-white/10" />
        </>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-white/5" />
      <Glyph
        aria-hidden="true"
        strokeWidth={1.1}
        className="absolute inset-0 m-auto text-white/60"
        style={{ width: glyphSize, height: glyphSize }}
      />
    </div>
  )
}
