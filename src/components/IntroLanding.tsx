import { useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, Gamepad2 } from 'lucide-react'
import { GAMES } from '../data/games'
import { getSteamHeaderImage } from '../engine/recommend'

interface IntroLandingProps {
  onStartQuiz: () => void
}

interface FloatingCoverSpec {
  gameIndex: number
  top: string
  left: string
  widthClass: string
  rotate: number
  driftX: number
  bobY: number
  duration: number
  delay: number
  opacityClass: string
  blurClass: string
}

const INTRO_SLOGANS = [
  'Encuentra tu próximo juego en menos de un minuto.',
  'Menos scroll en tu biblioteca. Más tiempo jugando.',
  'Cinco recomendaciones reales según lo que buscas hoy.',
  'Tu biblioteca tiene cientos de títulos. Elegimos el indicado.',
  'Del bloqueo frente al catálogo a tu próxima gran partida.',
  'Dinos cómo quieres jugar hoy y acertamos con tu Top 5.',
]

const SLOGAN_STORAGE_KEY = 'wsipn-last-slogan-idx'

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

// 16 carátulas flotando en capas profundas con deriva muy pausada y orgánica
const FLOATING_COVERS: FloatingCoverSpec[] = [
  { gameIndex: 0, top: '6%', left: '3%', widthClass: 'w-40 sm:w-52', rotate: -5.5, driftX: 16, bobY: 7, duration: 50, delay: -6, opacityClass: 'opacity-40', blurClass: '' },
  { gameIndex: 55, top: '10%', left: '26%', widthClass: 'w-32 sm:w-44', rotate: 3.5, driftX: -14, bobY: 8, duration: 58, delay: -14, opacityClass: 'opacity-26', blurClass: 'blur-[1px]' },
  { gameIndex: 1, top: '5%', left: '54%', widthClass: 'w-36 sm:w-48', rotate: -2.8, driftX: 15, bobY: 7, duration: 54, delay: -10, opacityClass: 'opacity-36', blurClass: '' },
  { gameIndex: 54, top: '8%', left: '78%', widthClass: 'w-40 sm:w-56', rotate: 6.2, driftX: -17, bobY: 8, duration: 62, delay: -22, opacityClass: 'opacity-40', blurClass: '' },

  { gameIndex: 3, top: '28%', left: '-2%', widthClass: 'w-44 sm:w-56', rotate: 4.5, driftX: 18, bobY: 7, duration: 64, delay: -16, opacityClass: 'opacity-38', blurClass: '' },
  { gameIndex: 6, top: '26%', left: '19%', widthClass: 'w-32 sm:w-40', rotate: -6.5, driftX: -13, bobY: 8, duration: 52, delay: -5, opacityClass: 'opacity-22', blurClass: 'blur-[1.5px]' },
  { gameIndex: 10, top: '25%', left: '72%', widthClass: 'w-36 sm:w-48', rotate: -3.5, driftX: 14, bobY: 7, duration: 56, delay: -28, opacityClass: 'opacity-25', blurClass: 'blur-[1.5px]' },
  { gameIndex: 17, top: '32%', left: '84%', widthClass: 'w-40 sm:w-52', rotate: 5.5, driftX: -18, bobY: 7, duration: 55, delay: -9, opacityClass: 'opacity-40', blurClass: '' },

  { gameIndex: 4, top: '52%', left: '4%', widthClass: 'w-36 sm:w-48', rotate: -7, driftX: 15, bobY: 7, duration: 51, delay: -19, opacityClass: 'opacity-36', blurClass: '' },
  { gameIndex: 5, top: '54%', left: '22%', widthClass: 'w-32 sm:w-44', rotate: 2.8, driftX: -14, bobY: 7, duration: 60, delay: -7, opacityClass: 'opacity-22', blurClass: 'blur-[1.5px]' },
  { gameIndex: 20, top: '50%', left: '70%', widthClass: 'w-36 sm:w-44', rotate: 4.5, driftX: 15, bobY: 8, duration: 57, delay: -24, opacityClass: 'opacity-24', blurClass: 'blur-[1.5px]' },
  { gameIndex: 40, top: '56%', left: '82%', widthClass: 'w-40 sm:w-56', rotate: -4.5, driftX: -16, bobY: 7, duration: 59, delay: -12, opacityClass: 'opacity-40', blurClass: '' },

  { gameIndex: 15, top: '76%', left: '2%', widthClass: 'w-40 sm:w-52', rotate: 3.8, driftX: 17, bobY: 7, duration: 61, delay: -15, opacityClass: 'opacity-38', blurClass: '' },
  { gameIndex: 22, top: '78%', left: '28%', widthClass: 'w-36 sm:w-44', rotate: -3.5, driftX: -15, bobY: 8, duration: 53, delay: -21, opacityClass: 'opacity-32', blurClass: '' },
  { gameIndex: 83, top: '75%', left: '53%', widthClass: 'w-36 sm:w-48', rotate: 5.2, driftX: 14, bobY: 7, duration: 63, delay: -8, opacityClass: 'opacity-32', blurClass: '' },
  { gameIndex: 76, top: '77%', left: '76%', widthClass: 'w-40 sm:w-52', rotate: -5.5, driftX: -16, bobY: 8, duration: 55, delay: -14, opacityClass: 'opacity-40', blurClass: '' },
]

const EASE_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1]

export function IntroLanding({ onStartQuiz }: IntroLandingProps) {
  const [slogan] = useState(pickVisitSlogan)

  return (
    <section className="relative flex min-h-[calc(100vh-65px)] items-center justify-center overflow-hidden bg-[#090A0F] px-4 py-16 text-[#F8F7F4]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {FLOATING_COVERS.map((spec, idx) => {
          const game = GAMES[spec.gameIndex % GAMES.length]
          return (
            <motion.div
              key={`${game.id}-${idx}`}
              style={{ top: spec.top, left: spec.left }}
              initial={{ opacity: 0, scale: 0.96, rotate: spec.rotate }}
              animate={{
                opacity: 1,
                scale: 1,
                x: [0, spec.driftX, 0, -spec.driftX, 0],
                y: [0, -spec.bobY, 0, spec.bobY, 0],
                rotate: [
                  spec.rotate,
                  spec.rotate + 1.1,
                  spec.rotate,
                  spec.rotate - 1.1,
                  spec.rotate,
                ],
              }}
              transition={{
                opacity: { duration: 2.6, delay: idx * 0.12, ease: 'easeOut' },
                scale: { duration: 2.6, delay: idx * 0.12, ease: 'easeOut' },
                x: {
                  duration: spec.duration,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: spec.delay,
                },
                y: {
                  duration: spec.duration * 0.92,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: spec.delay * 0.75,
                },
                rotate: {
                  duration: spec.duration * 1.15,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: spec.delay,
                },
              }}
              className={`absolute ${spec.widthClass} ${spec.opacityClass} ${spec.blurClass}`}
            >
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#14151D] shadow-[0_24px_60px_rgba(0,0,0,0.72)]">
                <img
                  src={getSteamHeaderImage(game.steamAppId)}
                  alt=""
                  loading="eager"
                  className="aspect-[460/215] w-full object-cover"
                />
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Viñeta cinematográfica y halos cálido-fríos en respiración muy lenta */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(9,10,15,0.94)_0%,rgba(9,10,15,0.76)_48%,rgba(9,10,15,0.92)_100%)]" />
      <motion.div
        animate={{ opacity: [0.12, 0.2, 0.12], scale: [0.96, 1.05, 0.96] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EA4C2B] blur-[155px]"
      />
      <motion.div
        animate={{ opacity: [0.07, 0.13, 0.07], scale: [1.04, 0.96, 1.04] }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute left-1/3 top-1/3 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500 blur-[150px]"
      />

      <div className="relative z-10 mx-auto max-w-3xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.65, delay: 0.15, ease: EASE_SILK }}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-zinc-200 backdrop-blur-md"
        >
          <Gamepad2 className="h-3.5 w-3.5 text-[#FF6445]" />
          {GAMES.length} juegos · Top 5 a medida
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.8, delay: 1.05, ease: EASE_SILK }}
          className="mt-7 text-[2.75rem] font-extrabold tracking-tight text-white sm:text-6xl lg:text-[4.5rem] lg:leading-[1.03]"
        >
          What Should I{' '}
          <span className="font-serif block font-normal italic text-[#FF6445] sm:inline">
            Play Now?
          </span>
        </motion.h1>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 1.55, delay: 2.05, ease: EASE_SILK }}
          className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-transparent via-[#FF6445] to-transparent"
        />

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.65, delay: 2.9, ease: EASE_SILK }}
          className="mx-auto mt-5 max-w-xl text-base font-light tracking-wide text-zinc-300 sm:text-xl"
        >
          {slogan}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.65, delay: 3.85, ease: EASE_SILK }}
          className="mt-9 flex flex-col items-center gap-4"
        >
          <motion.button
            type="button"
            whileTap={{ scale: 0.985 }}
            onClick={onStartQuiz}
            className="group inline-flex items-center gap-2.5 rounded-full bg-white px-9 py-4 text-sm font-bold text-[#090A0F] shadow-[0_14px_45px_rgba(255,255,255,0.18)] transition-all duration-300 hover:bg-[#FFF5F2] hover:shadow-[0_18px_50px_rgba(255,100,69,0.28)]"
          >
            Empezar test
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </motion.button>

          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">
            6 preguntas · Sin registro · Enlaces directos a Steam
          </span>
        </motion.div>
      </div>
    </section>
  )
}
