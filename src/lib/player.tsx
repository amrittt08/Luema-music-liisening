/* eslint-disable react-refresh/only-export-components -- provider module also exports its hook */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { AmbientEngine, PRESETS } from './audio'
import { TRACKS, trackById, type Track } from '../data/catalog'
import { historyKey, likesKey, useAuth } from './auth'
import { readJSON, writeJSON } from './storage'

export type RepeatMode = 'off' | 'all' | 'one'

type PlayerContextValue = {
  current: Track | null
  isPlaying: boolean
  progress: number
  queue: string[]
  volume: number
  muted: boolean
  shuffle: boolean
  repeat: RepeatMode
  likes: string[]
  history: string[]
  playTrack: (track: Track, contextIds?: string[]) => void
  toggle: () => void
  next: () => void
  prev: () => void
  seek: (seconds: number) => void
  setVolume: (value: number) => void
  toggleMute: () => void
  toggleShuffle: () => void
  cycleRepeat: () => void
  toggleLike: (trackId: string) => void
  isLiked: (trackId: string) => boolean
  getAnalyser: () => AnalyserNode | null
  stop: () => void
}

const VOLUME_KEY = 'lumen.volume.v1'
const PlayerContext = createContext<PlayerContextValue | null>(null)

function loadIds(key: string | null): string[] {
  if (!key) return []
  const stored = readJSON<string[]>(key, [])
  return Array.isArray(stored) ? stored.filter((id) => Boolean(trackById[id])) : []
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()

  // Hydrated once per account: <PlayerForAccount> remounts this provider when
  // the signed-in listener changes.
  const [likes, setLikes] = useState<string[]>(() =>
    loadIds(user ? likesKey(user.id) : null),
  )
  const [history, setHistory] = useState<string[]>(() =>
    loadIds(user ? historyKey(user.id) : null),
  )

  const engineRef = useRef<AmbientEngine | null>(null)
  const progressRef = useRef(0)
  const queueRef = useRef<string[]>([])
  const likesRef = useRef<string[]>(likes)
  const historyRef = useRef<string[]>(history)
  const volumeRef = useRef(0.72)
  const finishRef = useRef<() => void>(() => undefined)

  const [current, setCurrent] = useState<Track | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [queue, setQueue] = useState<string[]>([])
  const [volume, setVolumeState] = useState(() => {
    const stored = readJSON<number>(VOLUME_KEY, 0.72)
    return typeof stored === 'number' ? Math.min(1, Math.max(0, stored)) : 0.72
  })
  const [muted, setMuted] = useState(false)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState<RepeatMode>('all')
  const ensureEngine = useCallback(() => {
    if (!engineRef.current) {
      const engine = new AmbientEngine()
      engine.setVolume(volumeRef.current)
      engineRef.current = engine
    }
    return engineRef.current
  }, [])

  useEffect(() => {
    queueRef.current = queue
  }, [queue])

  useEffect(() => {
    volumeRef.current = muted ? 0 : volume
    engineRef.current?.setVolume(volumeRef.current)
    writeJSON(VOLUME_KEY, volume)
  }, [volume, muted])

  useEffect(() => {
    if (!current || !isPlaying) {
      engineRef.current?.stop()
      return
    }
    const engine = ensureEngine()
    const preset = PRESETS[current.preset] ?? PRESETS.aurora
    void engine.start(preset).catch(() => undefined)
  }, [current, isPlaying, ensureEngine])

  useEffect(() => {
    return () => {
      engineRef.current?.dispose()
      engineRef.current = null
    }
  }, [])

  const begin = useCallback(
    (track: Track) => {
      setCurrent(track)
      setProgress(0)
      progressRef.current = 0
      setIsPlaying(true)

      const nextHistory = [track.id, ...historyRef.current.filter((id) => id !== track.id)].slice(
        0,
        14,
      )
      historyRef.current = nextHistory
      setHistory(nextHistory)
      if (user) writeJSON(historyKey(user.id), nextHistory)
    },
    [user],
  )

  const startById = useCallback(
    (id: string) => {
      const track = trackById[id]
      if (track) begin(track)
    },
    [begin],
  )

  const playTrack = useCallback(
    (track: Track, contextIds?: string[]) => {
      if (contextIds && contextIds.length > 0) setQueue(contextIds)
      begin(track)
    },
    [begin],
  )

  const toggle = useCallback(() => {
    if (!current) {
      const fallback = TRACKS[0]
      if (!queueRef.current.length) setQueue(TRACKS.map((track) => track.id))
      begin(fallback)
      return
    }
    setIsPlaying((playing) => !playing)
  }, [current, begin])

  const step = useCallback(
    (direction: 1 | -1) => {
      if (!current) {
        begin(TRACKS[0])
        return
      }

      const ids = queueRef.current.length ? queueRef.current : TRACKS.map((track) => track.id)

      if (shuffle && direction === 1) {
        const pool = ids.filter((id) => id !== current.id)
        const pick = pool[Math.floor(Math.random() * pool.length)]
        if (pick) startById(pick)
        return
      }

      const index = ids.indexOf(current.id)
      let target = index + direction
      if (target >= ids.length) target = repeat === 'off' ? ids.length - 1 : 0
      if (target < 0) target = ids.length - 1

      const id = ids[target]
      if (!id) return
      if (id === current.id) {
        progressRef.current = 0
        setProgress(0)
        return
      }
      startById(id)
    },
    [current, begin, shuffle, repeat, startById],
  )

  const next = useCallback(() => step(1), [step])
  const prev = useCallback(() => step(-1), [step])

  const finish = useCallback(() => {
    if (!current) return

    if (repeat === 'one') {
      progressRef.current = 0
      setProgress(0)
      const engine = ensureEngine()
      void engine.start(PRESETS[current.preset] ?? PRESETS.aurora).catch(() => undefined)
      return
    }

    const ids = queueRef.current.length ? queueRef.current : TRACKS.map((track) => track.id)

    if (shuffle) {
      const pool = ids.filter((id) => id !== current.id)
      const pick = pool[Math.floor(Math.random() * pool.length)]
      if (pick) startById(pick)
      else setIsPlaying(false)
      return
    }

    const index = ids.indexOf(current.id)
    const nextId = ids[index + 1] ?? (repeat === 'all' ? ids[0] : undefined)
    if (nextId) {
      startById(nextId)
    } else {
      setIsPlaying(false)
      engineRef.current?.stop()
    }
  }, [current, repeat, shuffle, ensureEngine, startById])

  useEffect(() => {
    finishRef.current = finish
  }, [finish])

  // Advance the playhead with a wall clock so the progress bar stays honest
  // even if the tab is throttled.
  useEffect(() => {
    if (!isPlaying || !current) return

    let last = performance.now()
    const timer = window.setInterval(() => {
      const now = performance.now()
      const delta = Math.min(2, (now - last) / 1000)
      last = now

      const nextProgress = progressRef.current + delta
      if (nextProgress >= current.duration) {
        progressRef.current = current.duration
        setProgress(current.duration)
        finishRef.current()
        return
      }
      progressRef.current = nextProgress
      setProgress(nextProgress)
    }, 250)

    return () => window.clearInterval(timer)
  }, [isPlaying, current])

  const seek = useCallback(
    (seconds: number) => {
      if (!current) return
      const value = Math.min(current.duration, Math.max(0, seconds))
      progressRef.current = value
      setProgress(value)
    },
    [current],
  )

  const setVolume = useCallback((value: number) => {
    const clamped = Math.min(1, Math.max(0, value))
    setVolumeState(clamped)
    if (clamped > 0) setMuted(false)
  }, [])

  const toggleMute = useCallback(() => setMuted((value) => !value), [])
  const toggleShuffle = useCallback(() => setShuffle((value) => !value), [])

  const cycleRepeat = useCallback(() => {
    setRepeat((mode) => (mode === 'off' ? 'all' : mode === 'all' ? 'one' : 'off'))
  }, [])

  const toggleLike = useCallback(
    (trackId: string) => {
      const existing = likesRef.current
      const nextLikes = existing.includes(trackId)
        ? existing.filter((id) => id !== trackId)
        : [trackId, ...existing]

      likesRef.current = nextLikes
      setLikes(nextLikes)
      if (user) writeJSON(likesKey(user.id), nextLikes)
    },
    [user],
  )

  const isLiked = useCallback((trackId: string) => likes.includes(trackId), [likes])

  const getAnalyser = useCallback(() => engineRef.current?.getAnalyser() ?? null, [])

  const stop = useCallback(() => {
    setIsPlaying(false)
    engineRef.current?.stop()
  }, [])

  const value = useMemo<PlayerContextValue>(
    () => ({
      current,
      isPlaying,
      progress,
      queue,
      volume,
      muted,
      shuffle,
      repeat,
      likes,
      history,
      playTrack,
      toggle,
      next,
      prev,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      toggleLike,
      isLiked,
      getAnalyser,
      stop,
    }),
    [
      current,
      isPlaying,
      progress,
      queue,
      volume,
      muted,
      shuffle,
      repeat,
      likes,
      history,
      playTrack,
      toggle,
      next,
      prev,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      toggleLike,
      isLiked,
      getAnalyser,
      stop,
    ],
  )

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
}

export function usePlayer(): PlayerContextValue {
  const context = useContext(PlayerContext)
  if (!context) {
    throw new Error('usePlayer must be used inside <PlayerProvider>')
  }
  return context
}
