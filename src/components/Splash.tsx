import { Logo } from './Logo'

export function Splash() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink">
      <div className="flex flex-col items-center gap-7">
        <div className="relative">
          <span className="absolute inset-0 -m-6 rounded-full border border-amber/10 animate-pulse-soft" />
          <Logo markOnly />
        </div>
        <p className="text-[10px] uppercase tracking-[0.32em] text-muted/70">Tuning the room</p>
      </div>
    </div>
  )
}
