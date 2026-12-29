import { useEffect, useRef } from 'react'
import { usePlayer } from '../lib/player'

/** Live spectrum read straight from the Web Audio analyser. */
export function Visualizer({ className = '' }: { className?: string }) {
  const { getAnalyser, isPlaying } = usePlayer()
  const barsRef = useRef<Array<HTMLSpanElement | null>>([])

  useEffect(() => {
    const bars = barsRef.current
    const analyser = getAnalyser()

    if (!analyser || !isPlaying) {
      bars.forEach((bar, index) => {
        if (bar) bar.style.height = `${10 + Math.sin(index) * 3}%`
      })
      return
    }

    const data = new Uint8Array(analyser.frequencyBinCount)
    let frame = 0

    const loop = () => {
      analyser.getByteFrequencyData(data)
      bars.forEach((bar, index) => {
        if (!bar) return
        const bin = Math.min(data.length - 1, Math.floor((index / bars.length) * 40) + 2)
        const value = data[bin] / 255
        bar.style.height = `${Math.max(8, value * 100)}%`
      })
      frame = requestAnimationFrame(loop)
    }

    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [getAnalyser, isPlaying])

  return (
    <div className={`flex h-8 items-end gap-[3px] ${className}`} aria-hidden="true">
      {Array.from({ length: 18 }, (_, index) => (
        <span
          key={index}
          ref={(element) => {
            barsRef.current[index] = element
          }}
          className="w-[3px] rounded-full bg-gradient-to-t from-amber/35 to-amber/90"
          style={{ height: '12%', transition: 'height 90ms linear' }}
        />
      ))}
    </div>
  )
}
