type EqualizerProps = {
  className?: string
  bars?: number
  active?: boolean
}

/** Three dancing bars used as a "now playing" marker on cards. */
export function Equalizer({ className = '', bars = 3, active = true }: EqualizerProps) {
  return (
    <span
      aria-hidden="true"
      className={`flex items-end gap-[2px] ${className}`}
    >
      {Array.from({ length: bars }, (_, index) => (
        <span
          key={index}
          className={active ? 'animate-eq-bar' : ''}
          style={{
            height: `${[9, 14, 7, 12, 8][index % 5]}px`,
            animationDelay: `${index * 140}ms`,
            animationDuration: `${900 + index * 130}ms`,
            width: bars > 4 ? 2 : 2.5,
            borderRadius: 2,
            background: 'currentColor',
            transform: active ? undefined : 'scaleY(0.4)',
            transformOrigin: 'bottom',
          }}
        />
      ))}
    </span>
  )
}
