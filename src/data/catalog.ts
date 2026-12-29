export type Category = 'Ambient' | 'Drone' | 'Piano' | 'Field' | 'Noise' | 'Choral'

export type Track = {
  id: string
  title: string
  artist: string
  collection: string
  category: Category
  /** Duration in seconds. */
  duration: number
  preset: string
  hue: [number, number]
  art: 1 | 2 | 3
  description: string
  plays: string
  curator: string
}

export type Playlist = {
  id: string
  title: string
  subtitle: string
  description: string
  trackIds: string[]
  hue: [number, number]
}

export type Station = {
  id: string
  name: string
  tagline: string
  description: string
  preset: string
  trackId: string
  listeners: string
  hue: [number, number]
}

export const CATEGORIES: Category[] = ['Ambient', 'Drone', 'Piano', 'Field', 'Noise', 'Choral']

export const TRACKS: Track[] = [
  {
    id: 'aurora-drift',
    title: 'Aurora Drift',
    artist: 'Nils Haven',
    collection: 'Northern Rooms',
    category: 'Ambient',
    duration: 1930,
    preset: 'aurora',
    hue: [28, 262],
    art: 2,
    description:
      'Slow pads that open like a curtain of light. Recorded at 3am in a cabin with the windows left open.',
    plays: '12.4k',
    curator: 'Lumen Sessions',
  },
  {
    id: 'low-tide-memory',
    title: 'Low Tide Memory',
    artist: 'Sable Coast',
    collection: 'Saltwater Studies',
    category: 'Field',
    duration: 1725,
    preset: 'lowtide',
    hue: [188, 232],
    art: 1,
    description:
      'Tape-looped shoreline, half-remembered chords, and a low drone that sits just under the room tone.',
    plays: '8.9k',
    curator: 'Sable Coast',
  },
  {
    id: 'cathedral-of-dust',
    title: 'Cathedral of Dust',
    artist: 'Ivo Marchetti',
    collection: 'Long Halls',
    category: 'Choral',
    duration: 2480,
    preset: 'choir',
    hue: [38, 16],
    art: 3,
    description:
      'Vowel shapes stretched into architectural reverb. Best heard after midnight, lights very low.',
    plays: '6.2k',
    curator: 'Lumen Sessions',
  },
  {
    id: 'static-bloom',
    title: 'Static Bloom',
    artist: 'Kira Vane',
    collection: 'Soft Interference',
    category: 'Noise',
    duration: 1440,
    preset: 'glass',
    hue: [312, 268],
    art: 2,
    description:
      'Filtered static that flowers into glassy overtones. A gentle guard against silence.',
    plays: '15.1k',
    curator: 'Kira Vane',
  },
  {
    id: 'nocturne-empty-rooms',
    title: 'Nocturne for Empty Rooms',
    artist: 'Elin Sør',
    collection: 'Night Etudes',
    category: 'Piano',
    duration: 2175,
    preset: 'nocturne',
    hue: [228, 288],
    art: 3,
    description:
      'A piano figure played once, then left to decay. Performed on a detuned upright in Bergen.',
    plays: '21.7k',
    curator: 'Elin Sør',
  },
  {
    id: 'moth-season',
    title: 'Moth Season',
    artist: 'Pale Signal',
    collection: 'Warm Static',
    category: 'Ambient',
    duration: 1325,
    preset: 'hush',
    hue: [44, 20],
    art: 1,
    description:
      'Weightless tones drifting toward a single lamp. Warm, dusty, and quietly alive.',
    plays: '4.8k',
    curator: 'Pale Signal',
  },
  {
    id: 'deep-field',
    title: 'Deep Field',
    artist: 'Orbital Choir',
    collection: 'Slow Astronomy',
    category: 'Drone',
    duration: 2700,
    preset: 'drone',
    hue: [248, 292],
    art: 3,
    description:
      'One chord, sustained for forty-five minutes, with a slow orbit of overtones around it.',
    plays: '9.3k',
    curator: 'Lumen Sessions',
  },
  {
    id: 'rain-observatory',
    title: 'Rain on the Observatory',
    artist: 'Mirren',
    collection: 'Weather for Rooms',
    category: 'Field',
    duration: 1830,
    preset: 'rainfield',
    hue: [196, 212],
    art: 2,
    description:
      'Rain on a copper dome, captured with contact microphones and folded into a warm low end.',
    plays: '18.6k',
    curator: 'Mirren',
  },
  {
    id: 'glass-meridian',
    title: 'Glass Meridian',
    artist: 'Aya Takeda',
    collection: 'Clear Objects',
    category: 'Piano',
    duration: 1600,
    preset: 'glass',
    hue: [168, 212],
    art: 1,
    description:
      'Prepared piano, bowed cymbals, and a melody that keeps almost resolving.',
    plays: '7.5k',
    curator: 'Aya Takeda',
  },
  {
    id: 'slow-comet',
    title: 'Slow Comet',
    artist: 'Valle',
    collection: 'Long Exposures',
    category: 'Ambient',
    duration: 1195,
    preset: 'aurora',
    hue: [18, 300],
    art: 2,
    description:
      'A nineteen-minute arc of light. Starts almost inaudible, leaves the room changed.',
    plays: '11.2k',
    curator: 'Lumen Sessions',
  },
  {
    id: 'temple-small-hours',
    title: 'Temple of Small Hours',
    artist: 'Ansel Grey',
    collection: 'Long Halls',
    category: 'Choral',
    duration: 2010,
    preset: 'choir',
    hue: [32, 268],
    art: 3,
    description:
      'Layered voices, no words, recorded in a stone chapel with a nine-second tail.',
    plays: '5.4k',
    curator: 'Lumen Sessions',
  },
  {
    id: 'neon-fog',
    title: 'Neon Fog',
    artist: 'Lux Minor',
    collection: 'City After Rain',
    category: 'Noise',
    duration: 1630,
    preset: 'nocturne',
    hue: [286, 202],
    art: 1,
    description:
      'Streetlight haze turned into a slow-moving chord bed. For late walks home.',
    plays: '13.8k',
    curator: 'Lux Minor',
  },
  {
    id: 'hollow-sun',
    title: 'Hollow Sun',
    artist: 'Sable Coast',
    collection: 'Saltwater Studies',
    category: 'Drone',
    duration: 2105,
    preset: 'lowtide',
    hue: [36, 196],
    art: 2,
    description:
      'A warm, sun-bleached drone that never quite lands. Good with the curtains closed.',
    plays: '3.9k',
    curator: 'Sable Coast',
  },
  {
    id: 'paper-lanterns',
    title: 'Paper Lanterns',
    artist: 'Kira Vane',
    collection: 'Soft Interference',
    category: 'Piano',
    duration: 1305,
    preset: 'hush',
    hue: [40, 352],
    art: 3,
    description:
      'Felted piano and breath, suspended above a quiet room. Ends before you notice.',
    plays: '10.6k',
    curator: 'Kira Vane',
  },
]

export const trackById: Record<string, Track> = Object.fromEntries(
  TRACKS.map((track) => [track.id, track]),
)

export const PLAYLISTS: Playlist[] = [
  {
    id: 'late-night-drive',
    title: 'Late Night Drive',
    subtitle: '48 min · 4 sessions',
    description: 'Headlights, empty roads, and a warm low end.',
    trackIds: ['nocturne-empty-rooms', 'neon-fog', 'aurora-drift', 'low-tide-memory'],
    hue: [250, 288],
  },
  {
    id: 'weather-for-rooms',
    title: 'Weather for Rooms',
    subtitle: '1 hr 12 min · 5 sessions',
    description: 'Rain, wind, and the sound of a room settling.',
    trackIds: ['rain-observatory', 'low-tide-memory', 'hollow-sun', 'moth-season', 'paper-lanterns'],
    hue: [196, 216],
  },
  {
    id: 'deep-focus',
    title: 'Deep Focus',
    subtitle: '2 hr 4 min · 5 sessions',
    description: 'Minimal movement. Nothing to follow, nothing to resist.',
    trackIds: ['deep-field', 'static-bloom', 'glass-meridian', 'slow-comet', 'temple-small-hours'],
    hue: [160, 232],
  },
  {
    id: 'sunday-light',
    title: 'Sunday Morning Light',
    subtitle: '36 min · 3 sessions',
    description: 'Slow coffee, open windows, no notifications.',
    trackIds: ['paper-lanterns', 'moth-season', 'aurora-drift'],
    hue: [38, 18],
  },
]

export const STATIONS: Station[] = [
  {
    id: 'lumen-radio',
    name: 'Lumen Radio',
    tagline: 'Continuous generative ambient',
    description:
      'An endless, unannounced stream of pads, drones, and slow piano. It never repeats.',
    preset: 'aurora',
    trackId: 'aurora-drift',
    listeners: '2,148 listening',
    hue: [28, 268],
  },
  {
    id: 'drone-room',
    name: 'The Drone Room',
    tagline: 'Single chords, long stays',
    description: 'Low sustained tones for deep work and long reading sessions.',
    preset: 'drone',
    trackId: 'deep-field',
    listeners: '731 listening',
    hue: [248, 288],
  },
  {
    id: 'rain-channel',
    name: 'Rain Channel',
    tagline: 'Weather, all night',
    description: 'Field recordings layered with soft harmony. Bring a blanket.',
    preset: 'rainfield',
    trackId: 'rain-observatory',
    listeners: '1,204 listening',
    hue: [196, 224],
  },
  {
    id: 'after-hours',
    name: 'After Hours',
    tagline: 'The room after everyone leaves',
    description: 'Nocturnes, tape hiss, and the occasional neon chord.',
    preset: 'nocturne',
    trackId: 'nocturne-empty-rooms',
    listeners: '568 listening',
    hue: [286, 308],
  },
]

export const MOODS = ['All', ...CATEGORIES] as const

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const secs = total % 60
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }
  return `${minutes}:${String(secs).padStart(2, '0')}`
}

export function formatLongDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60)
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const rest = minutes % 60
    return rest ? `${hours} hr ${rest} min` : `${hours} hr`
  }
  return `${minutes} min`
}
