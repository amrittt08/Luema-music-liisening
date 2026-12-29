import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { SessionCard } from '../components/SessionCard'
import { CATEGORIES, TRACKS, type Category } from '../data/catalog'

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const [category, setCategory] = useState<'All' | Category>('All')

  // The URL is the single source of truth for the query, so the topbar search,
  // deep links and the field itself can never drift apart.
  const setQuery = (value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set('q', value)
    else next.delete('q')
    setSearchParams(next, { replace: true })
  }

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return TRACKS.filter((track) => {
      if (category !== 'All' && track.category !== category) return false
      if (!needle) return true
      return [track.title, track.artist, track.collection, track.category, track.description]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    })
  }, [query, category])

  const hasFilters = Boolean(query) || category !== 'All'

  const clearFilters = () => {
    setQuery('')
    setCategory('All')
  }

  return (
    <div>
      <header className="max-w-2xl">
        <p className="text-[10px] uppercase tracking-[0.26em] text-amber/80">Explore</p>
        <h1 className="mt-2 font-display text-[38px] leading-[1.05] text-cream sm:text-[46px]">
          Find your frequency.
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          Fourteen long-form sessions across ambient, drone, piano, field recording, noise and
          choral music. Search by title, artist, or mood.
        </p>
      </header>

      <div className="relative mt-7 max-w-xl">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/60" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try “rain”, “piano”, or “Sable Coast”"
          aria-label="Search sessions"
          className="h-12 w-full rounded-2xl border border-white/[0.08] bg-white/[0.03] pl-11 pr-11 text-[13px] text-cream placeholder:text-muted/50 transition focus:border-amber/40 focus:bg-white/[0.05] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-white/[0.06] hover:text-cream"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 hidden items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-muted/60 sm:flex">
          <SlidersHorizontal className="h-3 w-3" /> Mood
        </span>
        {(['All', ...CATEGORIES] as const).map((option) => {
          const active = category === option
          return (
            <button
              key={option}
              type="button"
              onClick={() => setCategory(option)}
              aria-pressed={active}
              className={`rounded-full border px-3.5 py-1.5 text-[11.5px] transition ${
                active
                  ? 'border-amber/45 bg-amber/12 text-amber'
                  : 'border-white/[0.08] bg-white/[0.02] text-muted hover:border-white/20 hover:text-cream'
              }`}
            >
              {option}
            </button>
          )
        })}
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="ml-1 rounded-full px-2 py-1.5 text-[11.5px] text-muted/70 underline-offset-4 transition hover:text-cream hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-white/[0.06] pt-5">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted/70">
          {results.length} {results.length === 1 ? 'session' : 'sessions'}
          {query ? ` matching “${query.trim()}”` : ''}
        </p>
      </div>

      {results.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 xl:grid-cols-4">
          {results.map((track) => (
            <SessionCard
              key={track.id}
              track={track}
              contextIds={results.map((item) => item.id)}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-white/[0.1] bg-white/[0.015] px-6 py-16 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-muted">
            <Search className="h-5 w-5" />
          </span>
          <h2 className="mt-4 font-display text-[26px] text-cream">No sessions match that.</h2>
          <p className="mt-1.5 max-w-sm text-[12.5px] leading-relaxed text-muted">
            Try a broader mood, a different artist, or clear the filters to see the full catalogue.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-[12px] text-cream transition hover:border-amber/40 hover:bg-amber/10"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  )
}
