import { useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, LayoutGrid } from 'lucide-react'
import { GAMES } from '../data/games'
import { CATALOG_MILESTONE_LABEL } from '../engine/labels'
import { GameCover } from './GameCover'

interface IntroLandingProps {
  onStartQuiz: () => void
  onOpenCatalog: () => void
}

const INTRO_SLOGANS = [
  'Encuentra tu próximo juego en menos de un minuto.',
  'Menos duda frente al catálogo. Más tiempo jugando.',
  'Cinco recomendaciones calibradas para lo que buscas hoy.',
  'Tu biblioteca tiene cientos de títulos. Elegimos el indicado.',
]

const SLOGAN_STORAGE_KEY = 'wsipn-last-slogan-idx'
const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1]

function pickVisitSlogan(): string {
  try {
    const rawLast = sessionStorage.getItem(SLOGAN_STORAGE_KEY)
    const lastIdx = rawLast !== null ? Number.parseInt(rawLast, 10) : -1
    const candidates = INTRO_SLOGANS.map((_, idx) => idx).filter(
      (idx) => idx !== lastIdx
    )
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? 0
    sessionStorage.setItem(SLOGAN_STORAGE_KEY, String(chosen))
    return INTRO_SLOGANS[chosen]
  } catch {
    return INTRO_SLOGANS[0]
  }
}

/** Selecciona títulos variados repartidos por todo el catálogo para el escaparate. */
function buildShowcaseColumns() {
  const total = GAMES.length
  const perColumn = 22
  const stride = Math.max(1, Math.floor(total / (perColumn * 2)))
  const left = []
  const right = []

  for (let i = 0; i < perColumn; i++) {
    left.push(GAMES[(i * stride * 2) % total])
    right.push(GAMES[((i * stride * 2) + stride) % total])
  }

  return { left, right }
}

const { left: LEFT_REEL_GAMES, right: RIGHT_REEL_GAMES } = buildShowcaseColumns()

export function IntroLanding({
  onStartQuiz,
  onOpenCatalog,
}: IntroLandingProps) {
  const [slogan] = useState(pickVisitSlogan)
  const leftGames = LEFT_REEL_GAMES
  const rightGames = RIGHT_REEL_GAMES

  return (
    <section className="relative flex min-h-[calc(100vh-57px)] items-center overflow-hidden px-4 py-12 sm:px-6 lg:py-14">
      {/* Iluminación ambiental tenue de fondo */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.45, 0.72, 0.45], scale: [0.96, 1.04, 0.96] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute right-[8%] top-[12%] h-[420px] w-[420px] rounded-full bg-[#FF5436]/[0.07] blur-[140px]"
      />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
            className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-400"
          >
            Motor de afinidad · {CATALOG_MILESTONE_LABEL} títulos de Steam
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.08, ease: EASE_OUT_EXPO }}
            className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.85rem] lg:leading-[1.03]"
          >
            What Should I{' '}
            <span className="font-serif block font-normal italic text-[#FF5436] sm:inline">
              Play Now?
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.18, ease: EASE_OUT_EXPO }}
            className="mt-5 max-w-lg text-base leading-relaxed text-zinc-300 sm:text-lg"
          >
            {slogan}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.28, ease: EASE_OUT_EXPO }}
            className="mt-9 flex flex-wrap items-center gap-3.5"
          >
            <button
              type="button"
              onClick={onStartQuiz}
              className="group inline-flex items-center gap-2.5 rounded-lg bg-[#FF5436] px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_36px_rgba(255,84,54,0.3)] transition-all duration-300 hover:bg-[#ff664b] hover:shadow-[0_14px_42px_rgba(255,84,54,0.42)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Comenzar
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={onOpenCatalog}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-5 py-3.5 text-sm font-semibold text-zinc-100 transition-all duration-300 hover:border-white/30 hover:bg-white/[0.08]"
            >
              <LayoutGrid className="h-4 w-4 text-[#FF5436]" />
              Ver catálogo completo
            </button>
          </motion.div>
        </div>

        {/* Escaparate infinito vertical con dos carriles descendiendo en bucle */}
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.05, delay: 0.16, ease: EASE_OUT_EXPO }}
          className="relative hidden lg:col-span-6 lg:block"
        >
          <div className="reel-stage relative h-[530px] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0D0F16] p-3 shadow-[0_30px_90px_rgba(0,0,0,0.55)] [mask-image:linear-gradient(to_bottom,transparent_0%,black_12%,black_88%,transparent_100%)]">
            <div className="grid h-full grid-cols-2 gap-3">
              <div className="overflow-hidden">
                <div className="animate-reel-down-a flex flex-col gap-3">
                  {[...leftGames, ...leftGames].map((game, idx) => (
                    <div
                      key={`${game.id}-a-${idx}`}
                      className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#141720] transition-transform duration-500 hover:border-white/20"
                    >
                      <GameCover
                        steamAppId={game.steamAppId}
                        title={game.title}
                        accentColor={game.accentColor}
                        priority={
                          idx < 6 ||
                          (idx >= leftGames.length && idx < leftGames.length + 6)
                        }
                        className="aspect-[460/215] w-full"
                      />
                      <div className="flex items-center justify-between gap-2 px-3 py-2 text-[11px]">
                        <span className="truncate font-semibold text-zinc-200">
                          {game.title}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                          {game.year}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="overflow-hidden">
                <div className="animate-reel-down-b flex flex-col gap-3">
                  {[...rightGames, ...rightGames].map((game, idx) => (
                    <div
                      key={`${game.id}-b-${idx}`}
                      className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#141720] transition-transform duration-500 hover:border-white/20"
                    >
                      <GameCover
                        steamAppId={game.steamAppId}
                        title={game.title}
                        accentColor={game.accentColor}
                        priority={
                          idx < 6 ||
                          (idx >= rightGames.length && idx < rightGames.length + 6)
                        }
                        className="aspect-[460/215] w-full"
                      />
                      <div className="flex items-center justify-between gap-2 px-3 py-2 text-[11px]">
                        <span className="truncate font-semibold text-zinc-200">
                          {game.title}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                          {game.year}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
