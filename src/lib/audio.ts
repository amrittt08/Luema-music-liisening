/**
 * A tiny generative ambient engine built on the Web Audio API.
 *
 * Each session in the catalogue maps to a preset: a root note, a scale, a
 * filter colour, a reverb amount and a "density" that controls how often new
 * voices bloom. The engine never plays files, so the listening room works
 * without external audio assets.
 */

export type Preset = {
  key: string
  root: number
  scale: number[]
  waveform: OscillatorType
  filter: number
  q: number
  density: number
  reverb: number
  noise: number
  drone: number
  gain: number
}

export const PRESETS: Record<string, Preset> = {
  aurora: {
    key: 'aurora',
    root: 220,
    scale: [0, 3, 5, 7, 10, 12, 15],
    waveform: 'sine',
    filter: 1500,
    q: 0.7,
    density: 2300,
    reverb: 0.55,
    noise: 0.012,
    drone: 0.018,
    gain: 0.7,
  },
  lowtide: {
    key: 'lowtide',
    root: 146.83,
    scale: [0, 2, 5, 7, 9, 12],
    waveform: 'triangle',
    filter: 900,
    q: 1.1,
    density: 2700,
    reverb: 0.5,
    noise: 0.035,
    drone: 0.024,
    gain: 0.75,
  },
  choir: {
    key: 'choir',
    root: 164.81,
    scale: [0, 4, 7, 11, 12, 16],
    waveform: 'sine',
    filter: 2100,
    q: 0.6,
    density: 3100,
    reverb: 0.72,
    noise: 0.008,
    drone: 0.02,
    gain: 0.72,
  },
  glass: {
    key: 'glass',
    root: 329.63,
    scale: [0, 2, 7, 9, 14, 16],
    waveform: 'sine',
    filter: 3000,
    q: 0.5,
    density: 1750,
    reverb: 0.45,
    noise: 0.01,
    drone: 0.012,
    gain: 0.55,
  },
  nocturne: {
    key: 'nocturne',
    root: 196,
    scale: [0, 3, 7, 10, 12, 15],
    waveform: 'triangle',
    filter: 1150,
    q: 0.9,
    density: 2600,
    reverb: 0.6,
    noise: 0.014,
    drone: 0.02,
    gain: 0.68,
  },
  hush: {
    key: 'hush',
    root: 110,
    scale: [0, 5, 7, 12, 17],
    waveform: 'sine',
    filter: 700,
    q: 0.8,
    density: 3300,
    reverb: 0.65,
    noise: 0.05,
    drone: 0.028,
    gain: 0.8,
  },
  drone: {
    key: 'drone',
    root: 73.42,
    scale: [0, 7, 12, 19],
    waveform: 'sawtooth',
    filter: 480,
    q: 2.2,
    density: 4200,
    reverb: 0.6,
    noise: 0.03,
    drone: 0.04,
    gain: 0.55,
  },
  rainfield: {
    key: 'rainfield',
    root: 174.61,
    scale: [0, 2, 5, 10, 12, 14],
    waveform: 'sine',
    filter: 1200,
    q: 0.8,
    density: 2150,
    reverb: 0.55,
    noise: 0.09,
    drone: 0.02,
    gain: 0.66,
  },
}

type Session = {
  gain: GainNode
  timer: number | null
  sources: AudioScheduledSourceNode[]
  nodes: AudioNode[]
}

const SEMITONE = (n: number) => 2 ** (n / 12)
const rand = (min: number, max: number) => min + Math.random() * (max - min)

export class AmbientEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private analyser: AnalyserNode | null = null
  private dry: GainNode | null = null
  private wet: GainNode | null = null
  private convolver: ConvolverNode | null = null
  private session: Session | null = null
  private volume = 0.7
  private preset: Preset | null = null
  private token = 0

  private build(): AudioContext {
    if (this.ctx) return this.ctx

    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) throw new Error('Web Audio is not supported in this browser.')

    const ctx = new Ctor()
    const master = ctx.createGain()
    master.gain.value = 0

    const analyser = ctx.createAnalyser()
    analyser.fftSize = 128
    analyser.smoothingTimeConstant = 0.82

    master.connect(analyser)
    analyser.connect(ctx.destination)

    const dry = ctx.createGain()
    dry.gain.value = 0.82
    dry.connect(master)

    const convolver = ctx.createConvolver()
    convolver.buffer = this.impulse(ctx)

    const wet = ctx.createGain()
    wet.gain.value = 0.5
    convolver.connect(wet)
    wet.connect(master)

    this.ctx = ctx
    this.master = master
    this.analyser = analyser
    this.dry = dry
    this.wet = wet
    this.convolver = convolver
    this.master.gain.value = this.volume * 0.5

    return ctx
  }

  private impulse(ctx: AudioContext): AudioBuffer {
    const seconds = 3.4
    const length = Math.floor(ctx.sampleRate * seconds)
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate)

    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel)
      for (let i = 0; i < length; i += 1) {
        const decay = (1 - i / length) ** 2.7
        data[i] = (Math.random() * 2 - 1) * decay
      }
    }
    return buffer
  }

  async start(preset: Preset): Promise<void> {
    const ctx = this.build()
    const token = ++this.token

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume()
      } catch {
        return
      }
    }

    // A newer start() may have landed while the context was resuming.
    if (token !== this.token) return

    this.preset = preset
    this.teardown()

    const sessionGain = ctx.createGain()
    sessionGain.gain.value = 0
    const session: Session = { gain: sessionGain, timer: null, sources: [], nodes: [sessionGain] }
    sessionGain.connect(this.dry!)

    // A light global send keeps the drones and noise bed in the same space as
    // the voices without drowning the whole mix in reverb.
    const send = ctx.createGain()
    send.gain.value = 0.3
    sessionGain.connect(send)
    send.connect(this.convolver!)
    session.nodes.push(send)

    this.session = session

    const now = ctx.currentTime
    sessionGain.gain.setValueAtTime(0, now)
    sessionGain.gain.linearRampToValueAtTime(1, now + 1.4)
    this.schedule(session)
    this.drone(session, preset, now)
    this.noiseBed(session, preset, now)
  }

  private schedule(session: Session) {
    const preset = this.preset
    if (!preset) return

    const tick = () => {
      if (this.session !== session || !this.ctx) return
      const voices = Math.random() > 0.72 ? 2 : 1
      for (let i = 0; i < voices; i += 1) {
        this.voice(session, preset, this.ctx.currentTime + i * rand(0.15, 0.5))
      }
    }

    tick()
    session.timer = window.setInterval(tick, preset.density + rand(-220, 320))
  }

  private voice(session: Session, preset: Preset, at: number) {
    const ctx = this.ctx
    if (!ctx) return

    const degree = preset.scale[Math.floor(Math.random() * preset.scale.length)]
    const octave = Math.random() > 0.62 ? 2 : 1
    const frequency = preset.root * SEMITONE(degree) * octave

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = preset.filter * rand(0.7, 1.35)
    filter.Q.value = preset.q

    const envelope = ctx.createGain()
    envelope.gain.value = 0

    filter.connect(envelope)
    envelope.connect(session.gain)

    const send = ctx.createGain()
    send.gain.value = rand(0.18, 0.42)
    filter.connect(send)
    send.connect(this.convolver!)

    const attack = rand(3.2, 7)
    const hold = rand(3, 7)
    const release = rand(5, 9)
    const peak = (preset.gain * rand(0.035, 0.07)) / 2
    const end = at + attack + hold + release

    for (const detune of [-rand(4, 9), rand(4, 9)]) {
      const osc = ctx.createOscillator()
      osc.type = preset.waveform
      osc.frequency.value = frequency
      osc.detune.value = detune
      osc.connect(filter)
      osc.start(at)
      osc.stop(end + 0.3)
      osc.onended = () => {
        osc.disconnect()
        if (session.sources.includes(osc)) {
          session.sources = session.sources.filter((source) => source !== osc)
        }
      }
      session.sources.push(osc)
    }

    envelope.gain.setValueAtTime(0, at)
    envelope.gain.linearRampToValueAtTime(peak, at + attack)
    envelope.gain.setValueAtTime(peak, at + attack + hold)
    envelope.gain.linearRampToValueAtTime(0, end)

    session.nodes.push(filter, envelope, send)
  }

  private drone(session: Session, preset: Preset, now: number) {
    const ctx = this.ctx
    if (!ctx) return

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = preset.filter * 0.5
    filter.Q.value = 1.4

    const gain = ctx.createGain()
    gain.gain.value = preset.drone
    filter.connect(gain)
    gain.connect(session.gain)

    for (const detune of [-6, 6]) {
      const osc = ctx.createOscillator()
      osc.type = preset.waveform === 'sawtooth' ? 'sawtooth' : 'sine'
      osc.frequency.value = preset.root / 2
      osc.detune.value = detune
      osc.connect(filter)
      osc.start(now)
      osc.stop(now + 60 * 60)
      session.sources.push(osc)
    }

    session.nodes.push(filter, gain)
  }

  private noiseBed(session: Session, preset: Preset, now: number) {
    const ctx = this.ctx
    if (!ctx || preset.noise <= 0) return

    const seconds = 2
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let last = 0
    for (let i = 0; i < data.length; i += 1) {
      const white = Math.random() * 2 - 1
      last = (last + 0.02 * white) / 1.02
      data[i] = last * 3.2
    }

    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 1100

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(preset.noise, now + 2)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(session.gain)
    source.start(now)

    session.sources.push(source)
    session.nodes.push(filter, gain)
  }

  stop() {
    this.token += 1
    this.teardown()
  }

  private teardown() {
    const session = this.session
    if (!session || !this.ctx) return

    this.session = null
    if (session.timer !== null) window.clearInterval(session.timer)

    const ctx = this.ctx
    const now = ctx.currentTime
    session.gain.gain.cancelScheduledValues(now)
    session.gain.gain.setValueAtTime(session.gain.gain.value, now)
    session.gain.gain.linearRampToValueAtTime(0, now + 0.7)

    window.setTimeout(() => {
      for (const source of session.sources) {
        try {
          source.stop()
        } catch {
          // already stopped
        }
      }
      for (const node of session.nodes) {
        try {
          node.disconnect()
        } catch {
          // ignore
        }
      }
    }, 900)
  }

  setVolume(volume: number) {
    this.volume = Math.min(1, Math.max(0, volume))
    if (!this.master || !this.ctx) return
    this.master.gain.setTargetAtTime(this.volume * 0.5, this.ctx.currentTime, 0.08)
  }

  getAnalyser(): AnalyserNode | null {
    return this.analyser
  }

  dispose() {
    this.stop()
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined)
      this.ctx = null
    }
    this.master = null
    this.analyser = null
    this.dry = null
    this.wet = null
    this.convolver = null
  }
}
