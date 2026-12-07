import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'
import {
  CATALOG_MILESTONE_LABEL,
  DIFFICULTY_SHORT_LABELS,
  MOOD_SHORT_LABELS,
  SESSION_SHORT_LABELS,
  SOCIAL_SHORT_LABELS,
  SPEC_SHORT_LABELS,
  formatGenresSummary,
} from '../engine/labels'
import type { QuizAnswers } from '../types/game'
import { BrandMark } from './BrandMark'

interface AnalyzingViewProps {
  answers: QuizAnswers
}

const THINKING_PHASES = [
  'Analizando tu perfil de sesión…',
  `Filtrando entre ${CATALOG_MILESTONE_LABEL} títulos de Steam…`,
  'Calibrando afinidad para tu Top 5…',
]

export function AnalyzingView({ answers }: AnalyzingViewProps) {
  const [phaseIndex, setPhaseIndex] = useState(0)
  const [progressPct, setProgressPct] = useState(0)
  const [lockedChips, setLockedChips] = useState(1)

  useEffect(() => {
    const phase1 = window.setTimeout(() => setPhaseIndex(1), 650)
    const phase2 = window.setTimeout(() => setPhaseIndex(2), 1380)

    const chipTimers = [2, 3, 4, 5, 6].map((count, idx) =>
      window.setTimeout(() => setLockedChips(count), 260 * (idx + 1))
    )

    const startTime = performance.now()
    const duration = 1850
    let rafId = 0

    const tick = (now: number) => {
      const elapsed = now - startTime
      const t = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setProgressPct(Math.round(eased * 100))
      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      window.clearTimeout(phase1)
      window.clearTimeout(phase2)
      chipTimers.forEach((id) => window.clearTimeout(id))
      cancelAnimationFrame(rafId)
    }
  }, [])

  const criteriaPills = [
    MOOD_SHORT_LABELS[answers.mood],
    SESSION_SHORT_LABELS[answers.session],
    SOCIAL_SHORT_LABELS[answers.social],
    DIFFICULTY_SHORT_LABELS[answers.difficulty],
    formatGenresSummary(answers.genres),
    SPEC_SHORT_LABELS[answers.specs],
  ]

  return (
    <section
      aria-live="polite"
      className="print:hidden relative mx-auto flex w-full max-w-lg flex-col items-center px-6 py-20 text-center sm:py-24"
    >
      {/* Aura coral respirando detrás del núcleo */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.35, 0.72, 0.45], scale: [0.92, 1.08, 0.98] }}
        transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-14 h-56 w-56 rounded-full bg-[#FF5436]/20 blur-[70px]"
      />

      {/* Núcleo orbital multicapa */}
      <div className="relative flex h-28 w-28 items-center justify-center">
        {/* Anillo exterior punteado */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 112 112"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 h-full w-full text-white/15"
        >
          <circle
            cx="56"
            cy="56"
            r="52"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeDasharray="4 7"
          />
        </motion.svg>

        {/* Arco orbital activo en sentido inverso */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 112 112"
          animate={{ rotate: -360 }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 h-full w-full"
        >
          <circle
            cx="56"
            cy="56"
            r="42"
            fill="none"
            stroke="rgba(255, 84, 54, 0.22)"
            strokeWidth="2"
          />
          <circle
            cx="56"
            cy="56"
            r="42"
            fill="none"
            stroke="#FF5436"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="68 196"
          />
        </motion.svg>

        {/* Medallón central especular */}
        <motion.div
          animate={{ scale: [0.96, 1.04, 0.98] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[#12151E] text-[#FF5436] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_12px_32px_rgba(255,84,54,0.22)]"
        >
          <BrandMark className="h-7 w-7" />
        </motion.div>
      </div>

      {/* Título de estado con transición vertical suave */}
      <div className="mt-7 h-8 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.h2
            key={phaseIndex}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="text-xl font-bold tracking-tight text-white sm:text-2xl"
          >
            {THINKING_PHASES[phaseIndex]}
          </motion.h2>
        </AnimatePresence>
      </div>

      <p className="mt-2 font-mono text-xs text-zinc-400">
        <span className="tabular-nums font-semibold text-white">
          {progressPct}%
        </span>{' '}
        · {CATALOG_MILESTONE_LABEL} títulos de Steam
      </p>

      {/* Barra de progreso calibrada (~2s) */}
      <div className="mt-6 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-white/[0.08]">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 2.02, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: 'left' }}
          className="h-full w-full rounded-full bg-gradient-to-r from-[#FF5436] via-[#FF7A59] to-[#FFB38A] shadow-[0_0_16px_rgba(255,84,54,0.7)]"
        />
      </div>

      {/* Criterios iluminándose en secuencia */}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-1.5">
        {criteriaPills.map((label, idx) => {
          const active = idx < lockedChips
          return (
            <motion.span
              key={label}
              animate={{
                opacity: active ? 1 : 0.38,
                scale: active ? 1 : 0.97,
              }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                active
                  ? 'border-[#FF5436]/40 bg-[#FF5436]/10 text-zinc-100'
                  : 'border-white/[0.07] bg-white/[0.02] text-zinc-500'
              }`}
            >
              <Check
                className={`h-3 w-3 transition-colors ${
                  active ? 'text-[#FF5436]' : 'text-zinc-600'
                }`}
              />
              {label}
            </motion.span>
          )
        })}
      </div>
    </section>
  )
}
