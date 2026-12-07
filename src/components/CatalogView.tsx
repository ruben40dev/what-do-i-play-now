import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowLeft,
  Bookmark,
  Clock,
  ExternalLink,
  Laptop,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { GAMES } from '../data/games'
import {
  CATALOG_MILESTONE_LABEL,
  GENRE_SHORT_LABELS,
  SOCIAL_SHORT_LABELS,
} from '../engine/labels'
import { getSteamStoreUrl } from '../engine/recommend'
import type { GenreCluster, SocialMode } from '../types/game'
import { GameCover } from './GameCover'

interface CatalogViewProps {
  savedIds: string[]
  onToggleSave: (gameId: string) => void
  onBackHome: () => void
  onStartQuiz: () => void
}

type SortMode = 'featured' | 'newest' | 'az'

const GENRE_FILTERS: Array<{ id: GenreCluster; label: string }> = [
  { id: 'any', label: 'Todos' },
  { id: 'rpg', label: GENRE_SHORT_LABELS.rpg },
  { id: 'shooter', label: GENRE_SHORT_LABELS.shooter },
  { id: 'indie', label: GENRE_SHORT_LABELS.indie },
  { id: 'strategy', label: GENRE_SHORT_LABELS.strategy },
  { id: 'platformer', label: GENRE_SHORT_LABELS.platformer },
  { id: 'horror', label: GENRE_SHORT_LABELS.horror },
]

const SOCIAL_FILTERS: Array<{ id: 'all' | SocialMode; label: string }> = [
  { id: 'all', label: 'Todos los modos' },
  { id: 'solo', label: SOCIAL_SHORT_LABELS.solo },
  { id: 'coop', label: SOCIAL_SHORT_LABELS.coop },
  { id: 'competitive', label: SOCIAL_SHORT_LABELS.competitive },
]

const PAGE_SIZE = 36
const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1]

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function CatalogView({
  savedIds,
  onToggleSave,
  onBackHome,
  onStartQuiz,
}: CatalogViewProps) {
  const [search, setSearch] = useState('')
  const [genreFilter, setGenreFilter] = useState<GenreCluster>('any')
  const [socialFilter, setSocialFilter] = useState<'all' | SocialMode>('all')
  const [lightOnly, setLightOnly] = useState(false)
  const [sortBy, setSortBy] = useState<SortMode>('featured')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const filteredGames = useMemo(() => {
    const q = normalize(search.trim())

    const list = GAMES.filter((game) => {
      if (genreFilter !== 'any' && !game.genres.includes(genreFilter)) {
        return false
      }
      if (socialFilter !== 'all' && !game.social.includes(socialFilter)) {
        return false
      }
      if (lightOnly && game.specs !== 'light') {
        return false
      }
      if (!q) return true

      const haystack = normalize(
        `${game.title} ${game.developer} ${game.tags.join(' ')} ${game.synopsis}`
      )
      return haystack.includes(q)
    })

    if (sortBy === 'newest') {
      return [...list].sort((a, b) => b.year - a.year || a.title.localeCompare(b.title))
    }
    if (sortBy === 'az') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title))
    }
    return list
  }, [search, genreFilter, socialFilter, lightOnly, sortBy])

  const shownGames = filteredGames.slice(0, visibleCount)
  const hasFilters =
    search.trim().length > 0 ||
    genreFilter !== 'any' ||
    socialFilter !== 'all' ||
    lightOnly

  const resetFilters = () => {
    setSearch('')
    setGenreFilter('any')
    setSocialFilter('all')
    setLightOnly(false)
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        className="flex flex-col gap-5 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-end lg:justify-between"
      >
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a portada
          </button>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Catálogo completo
          </h1>
          <p className="mt-1 font-mono text-xs text-zinc-400">
            {filteredGames.length === GAMES.length
              ? `${CATALOG_MILESTONE_LABEL} títulos de Steam en catálogo`
              : `${filteredGames.length} títulos coinciden con tu filtro`}
          </p>
        </div>

        <button
          type="button"
          onClick={onStartQuiz}
          className="inline-flex items-center gap-2 self-start rounded-lg bg-[#FF5436] px-5 py-2.5 text-xs font-bold text-white shadow-[0_10px_28px_rgba(255,84,54,0.28)] transition hover:bg-[#ff664b] lg:self-end"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Recomendación guiada (6 pasos)
        </button>
      </motion.div>

      {/* Controles de búsqueda y filtrado */}
      <div className="mt-6 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              aria-label="Buscar título, estudio o etiqueta"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setVisibleCount(PAGE_SIZE)
              }}
              placeholder={`Buscar entre ${CATALOG_MILESTONE_LABEL} juegos por título, estudio o etiqueta...`}
              className="w-full rounded-xl border border-white/12 bg-[#11131A] py-2.5 pl-10 pr-9 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#FF5436]"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setVisibleCount(PAGE_SIZE)
                }}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filtrar por modo de juego"
              value={socialFilter}
              onChange={(e) => {
                setSocialFilter(e.target.value as 'all' | SocialMode)
                setVisibleCount(PAGE_SIZE)
              }}
              className="cursor-pointer rounded-xl border border-white/12 bg-[#11131A] px-3 py-2.5 text-xs font-semibold text-zinc-200 outline-none transition focus:border-[#FF5436]"
            >
              {SOCIAL_FILTERS.map((mode) => (
                <option key={mode.id} value={mode.id}>
                  {mode.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setLightOnly((prev) => !prev)
                setVisibleCount(PAGE_SIZE)
              }}
              aria-pressed={lightOnly}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                lightOnly
                  ? 'border-[#FF5436] bg-[#FF5436]/15 text-[#FF8A70]'
                  : 'border-white/12 bg-[#11131A] text-zinc-300 hover:border-white/25 hover:text-white'
              }`}
            >
              <Laptop className="h-3.5 w-3.5" />
              Ligero / Deck
            </button>

            <select
              aria-label="Ordenar catálogo"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortMode)
                setVisibleCount(PAGE_SIZE)
              }}
              className="cursor-pointer rounded-xl border border-white/12 bg-[#11131A] px-3 py-2.5 text-xs font-semibold text-zinc-200 outline-none transition focus:border-[#FF5436]"
            >
              <option value="featured">Orden destacado</option>
              <option value="newest">Más recientes</option>
              <option value="az">Alfabético (A–Z)</option>
            </select>
          </div>
        </div>

        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {GENRE_FILTERS.map((genre) => {
            const active = genreFilter === genre.id
            return (
              <button
                key={genre.id}
                type="button"
                onClick={() => {
                  setGenreFilter(genre.id)
                  setVisibleCount(PAGE_SIZE)
                }}
                aria-pressed={active}
                className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-[#FF5436] bg-[#FF5436] text-white'
                    : 'border-white/10 bg-[#11131A] text-zinc-400 hover:border-white/25 hover:text-white'
                }`}
              >
                {genre.label}
              </button>
            )
          })}

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="shrink-0 px-2.5 py-1.5 font-mono text-[11px] text-[#FF8A70] underline underline-offset-4 hover:text-white"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {/* Cuadrícula de carátulas */}
      {shownGames.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/[0.08] bg-[#11131A] p-12 text-center">
          <p className="text-lg font-bold text-white">Sin coincidencias</p>
          <p className="mt-1 text-sm text-zinc-400">
            Prueba otra palabra clave o quita alguno de los filtros activos.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-lg bg-[#FF5436] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#ff664b]"
          >
            Restablecer catálogo
          </button>
        </div>
      ) : (
        <>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shownGames.map((game, idx) => {
              const saved = savedIds.includes(game.id)
              return (
                <motion.article
                  key={game.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: Math.min(idx % PAGE_SIZE, 8) * 0.02,
                    ease: EASE_OUT_EXPO,
                  }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11131A] transition duration-300 hover:border-white/20 hover:bg-[#141824]"
                >
                  <div className="relative aspect-[460/215] overflow-hidden bg-[#151822]">
                    <GameCover
                      steamAppId={game.steamAppId}
                      title={game.title}
                      accentColor={game.accentColor}
                      priority={idx < 9}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#11131A]/70 via-transparent to-black/20" />
                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      <span className="rounded bg-black/65 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-200 backdrop-blur-md">
                        {game.year}
                      </span>
                      {game.freeToPlay && (
                        <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 backdrop-blur-md">
                          Gratis
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                          {game.developer}
                        </p>
                        <h2 className="mt-1 truncate text-lg font-bold tracking-tight text-white">
                          {game.title}
                        </h2>
                      </div>
                    </div>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                      {game.synopsis}
                    </p>

                    <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                      {game.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3.5 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
                        <Clock className="h-3 w-3 text-[#FF5436]" />
                        <span className="truncate max-w-[140px]">
                          {game.sessionLabel}
                        </span>
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onToggleSave(game.id)}
                          aria-label={
                            saved
                              ? `Quitar ${game.title} de mi lista`
                              : `Guardar ${game.title} en mi lista`
                          }
                          className={`rounded-lg border p-2 transition ${
                            saved
                              ? 'border-[#FF5436] bg-[#FF5436]/15 text-[#FF8A70]'
                              : 'border-white/12 bg-white/[0.03] text-zinc-300 hover:border-white/30 hover:text-white'
                          }`}
                        >
                          <Bookmark
                            className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`}
                          />
                        </button>

                        <a
                          href={getSteamStoreUrl(game.steamAppId)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-[#090A0E] transition hover:bg-zinc-200"
                        >
                          Steam
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                </motion.article>
              )
            })}
          </div>

          {visibleCount < filteredGames.length && (
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 48)}
                className="rounded-xl border border-white/15 bg-[#11131A] px-6 py-3 text-xs font-bold text-white transition hover:border-[#FF5436]/70 hover:bg-[#161923]"
              >
                Mostrar más títulos ({filteredGames.length - visibleCount} restantes)
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filteredGames.length)}
                className="rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-zinc-400 transition hover:text-white"
              >
                Ver todos
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
