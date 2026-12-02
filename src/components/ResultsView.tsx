import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Bookmark,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Laptop,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import type { QuizAnswers, ScoredGame } from '../types/game'
import { getSteamHeaderImage, getSteamStoreUrl } from '../engine/recommend'
import {
  formatResultDateLong,
  formatResultTime,
} from '../utils/posterExport'
import { GameCover } from './GameCover'
import { PosterExportModal } from './PosterExportModal'

interface ResultsViewProps {
  recommendations: ScoredGame[]
  answers: QuizAnswers
  generatedAt: Date
  overlayOpen?: boolean
  savedIds: string[]
  onToggleSave: (gameId: string) => void
  onSkipGame: (gameId: string) => void
  onEditStep: (step: number) => void
  onRestart: () => void
  onNotify: (message: string) => void
}

const MOOD_CHIPS: Record<QuizAnswers['mood'], string> = {
  action: 'Adrenalina',
  story: 'Historia',
  chill: 'Relax',
  brain: 'Reto mental',
  addictive: 'Partidas rápidas',
  horror: 'Tensión',
}

const SESSION_CHIPS: Record<QuizAnswers['session'], string> = {
  short: '15–45 min',
  medium: '1–2 h',
  long: 'Maratón',
}

const SOCIAL_CHIPS: Record<QuizAnswers['social'], string> = {
  solo: 'En solitario',
  coop: 'Co-op',
  competitive: 'Competitivo',
}

const DIFFICULTY_CHIPS: Record<QuizAnswers['difficulty'], string> = {
  easy: 'Accesible',
  balanced: 'Equilibrado',
  hardcore: 'Exigente',
}

export function ResultsView({
  recommendations,
  answers,
  generatedAt,
  overlayOpen = false,
  savedIds,
  onToggleSave,
  onSkipGame,
  onEditStep,
  onRestart,
  onNotify,
}: ResultsViewProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isExportOpen, setIsExportOpen] = useState(false)

  const safeIndex =
    recommendations.length === 0
      ? 0
      : Math.min(activeIndex, recommendations.length - 1)
  const activeEntry = recommendations[safeIndex]

  const goPrev = () => {
    setActiveIndex((prev) => Math.max(0, prev - 1))
  }

  const goNext = () => {
    setActiveIndex((prev) =>
      Math.min(recommendations.length - 1, prev + 1)
    )
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isExportOpen || overlayOpen) return
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => Math.max(0, prev - 1))
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          Math.min(recommendations.length - 1, prev + 1)
        )
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [recommendations.length, isExportOpen, overlayOpen])

  const dateText = `${formatResultDateLong(generatedAt)} · ${formatResultTime(generatedAt)}`

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="print:hidden">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col gap-5 border-b border-[#E5E2D9] pb-6 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EA4C2B]">
                <Sparkles className="h-3.5 w-3.5" />
                Tu selección a medida
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFECE4] px-2.5 py-0.5 font-mono text-[11px] text-[#5C5952]">
                <Calendar className="h-3 w-3 text-[#EA4C2B]" />
                {dateText}
              </span>
            </div>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#151514] sm:text-4xl">
              Tu Top 5 para jugar ahora
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onEditStep(0)}
                className="rounded-full border border-[#DFDCD2] bg-white px-3 py-1 text-xs font-medium text-[#44423C] transition hover:border-[#151514]"
              >
                Mood: <strong>{MOOD_CHIPS[answers.mood]}</strong>
              </button>
              <button
                type="button"
                onClick={() => onEditStep(1)}
                className="rounded-full border border-[#DFDCD2] bg-white px-3 py-1 text-xs font-medium text-[#44423C] transition hover:border-[#151514]"
              >
                Tiempo: <strong>{SESSION_CHIPS[answers.session]}</strong>
              </button>
              <button
                type="button"
                onClick={() => onEditStep(2)}
                className="rounded-full border border-[#DFDCD2] bg-white px-3 py-1 text-xs font-medium text-[#44423C] transition hover:border-[#151514]"
              >
                Modo: <strong>{SOCIAL_CHIPS[answers.social]}</strong>
              </button>
              <button
                type="button"
                onClick={() => onEditStep(3)}
                className="rounded-full border border-[#DFDCD2] bg-white px-3 py-1 text-xs font-medium text-[#44423C] transition hover:border-[#151514]"
              >
                Reto: <strong>{DIFFICULTY_CHIPS[answers.difficulty]}</strong>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-end">
            <button
              type="button"
              onClick={() => setIsExportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#EA4C2B] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-[#d54021]"
            >
              <Download className="h-3.5 w-3.5" />
              Descargar Top 5
            </button>

            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#151514] px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#2C2C2A]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Repetir test
            </button>
          </div>
        </motion.div>

        {/* Carrusel 3D tipo carátulas lado a lado */}
        <div className="mt-8">
        <div className="relative flex h-[250px] items-center justify-center overflow-hidden select-none sm:h-[320px]">
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={(_event, info) => {
              if (info.offset.x < -45 || info.velocity.x < -300) {
                goNext()
              } else if (info.offset.x > 45 || info.velocity.x > 300) {
                goPrev()
              }
            }}
            style={{ perspective: 1200 }}
            className="relative flex h-full w-full cursor-grab items-center justify-center active:cursor-grabbing"
          >
            {recommendations.map((entry, idx) => {
              const offset = idx - safeIndex
              const absOffset = Math.abs(offset)
              const isCenter = offset === 0

              const scale = isCenter
                ? 1
                : absOffset === 1
                  ? 0.8
                  : absOffset === 2
                    ? 0.64
                    : 0.5
              const opacity = isCenter
                ? 1
                : absOffset === 1
                  ? 0.72
                  : absOffset === 2
                    ? 0.36
                    : 0
              const rotateY = offset * -14
              const translatePercent =
                offset === 0
                  ? 0
                  : offset > 0
                    ? 66 + (absOffset - 1) * 52
                    : -(66 + (absOffset - 1) * 52)
              const zIndex = 30 - absOffset * 10

              return (
                <motion.button
                  key={entry.game.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Ver puesto #${idx + 1}: ${entry.game.title}`}
                  initial={false}
                  animate={{
                    x: `${translatePercent}%`,
                    scale,
                    opacity,
                    rotateY,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 250,
                    damping: 26,
                  }}
                  style={{
                    zIndex,
                    transformStyle: 'preserve-3d',
                    pointerEvents: absOffset > 2 ? 'none' : 'auto',
                  }}
                  className={`absolute w-[76%] max-w-[460px] overflow-hidden rounded-[1.75rem] border text-left transition-shadow duration-300 ${
                    isCenter
                      ? 'border-[#151514]/20 shadow-[0_28px_65px_rgba(21,21,20,0.22)] ring-2 ring-[#EA4C2B]/30'
                      : 'border-[#DFDCD2] shadow-[0_14px_30px_rgba(21,21,20,0.12)]'
                  }`}
                >
                  <div className="relative aspect-[460/215] w-full bg-[#ECEAE3]">
                    <GameCover
                      steamAppId={entry.game.steamAppId}
                      title={entry.game.title}
                      accentColor={entry.game.accentColor}
                      className="h-full w-full"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                    <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-bold backdrop-blur-sm ${
                          isCenter
                            ? 'bg-[#151514]/92 text-white'
                            : 'bg-white/90 text-[#151514]'
                        }`}
                      >
                        #0{idx + 1}
                      </span>
                      <span className="tabular-nums rounded-full bg-[#EA4C2B] px-2.5 py-1 font-mono text-[11px] font-bold text-white shadow-xs">
                        {entry.matchScore}% MATCH
                      </span>
                    </div>

                    <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-2 text-white">
                      <p className="truncate text-base font-bold drop-shadow-sm sm:text-lg">
                        {entry.game.title}
                      </p>
                      <span className="shrink-0 font-mono text-[11px] text-white/85">
                        {entry.game.year}
                      </span>
                    </div>
                  </div>
                </motion.button>
              )
            })}
          </motion.div>

          <button
            type="button"
            onClick={goPrev}
            disabled={safeIndex === 0}
            aria-label="Juego anterior"
            className="absolute left-2 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-[#DFDCD2] bg-white/95 text-[#151514] shadow-md backdrop-blur-sm transition hover:border-[#151514] disabled:opacity-30 sm:left-4"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            disabled={safeIndex >= recommendations.length - 1}
            aria-label="Siguiente juego"
            className="absolute right-2 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-[#DFDCD2] bg-white/95 text-[#151514] shadow-md backdrop-blur-sm transition hover:border-[#151514] disabled:opacity-30 sm:right-4"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Selector rápido del #01 al #05 */}
        <div className="mt-4 flex items-center justify-center gap-2">
          {recommendations.map((entry, idx) => {
            const active = idx === safeIndex
            return (
              <button
                key={entry.game.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition ${
                  active
                    ? 'bg-[#151514] text-white shadow-sm'
                    : 'border border-[#DFDCD2] bg-white text-[#5E5B54] hover:border-[#151514]'
                }`}
              >
                <span>#0{idx + 1}</span>
                <span className="hidden max-w-[110px] truncate font-sans font-medium sm:inline">
                  {entry.game.title}
                </span>
              </button>
            )
          })}
        </div>
        <p className="mt-2.5 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#8C897F]">
          Desliza o usa las flechas para recorrer el Top 5
        </p>
      </div>

      {/* Ficha detallada del juego centrado */}
      {activeEntry && (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeEntry.game.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-6 max-w-3xl rounded-[2rem] border border-[#E5E2D9] bg-white p-6 shadow-[0_14px_40px_rgba(21,21,20,0.06)] sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B685F]">
              <span className="font-mono font-medium">
                Puesto #0{safeIndex + 1} · {activeEntry.game.developer} · {activeEntry.game.year}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {activeEntry.game.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#F3F1EA] px-2.5 py-1 text-[11px] font-medium text-[#44423C]"
                  >
                    {tag}
                  </span>
                ))}
                {activeEntry.game.specs === 'light' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                    <Laptop className="h-3 w-3" />
                    Ligero
                  </span>
                )}
              </div>
            </div>

            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#151514] sm:text-3xl">
              {activeEntry.game.title}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#4B4943] sm:text-base">
              {activeEntry.game.synopsis}
            </p>

            <div className="mt-5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#848076]">
                Por qué encaja contigo hoy
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {activeEntry.reasons.map((reason) => (
                  <span
                    key={reason}
                    className="inline-flex items-center gap-1 rounded-full border border-[#EA4C2B]/25 bg-[#FFF5F2] px-3 py-1 text-xs font-medium text-[#C0381C]"
                  >
                    <Check className="h-3 w-3" />
                    {reason}
                  </span>
                ))}
                {activeEntry.game.freeToPlay && (
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Gratis en Steam
                  </span>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[#EEECE4] pt-5">
              <a
                href={getSteamStoreUrl(activeEntry.game.steamAppId)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#151514] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2E2E2B]"
              >
                Ver en Steam
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => onToggleSave(activeEntry.game.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                  savedIds.includes(activeEntry.game.id)
                    ? 'border-[#EA4C2B] bg-[#FFF5F2] text-[#EA4C2B]'
                    : 'border-[#DFDCD2] bg-white text-[#151514] hover:border-[#151514]'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${
                    savedIds.includes(activeEntry.game.id) ? 'fill-current' : ''
                  }`}
                />
                {savedIds.includes(activeEntry.game.id) ? 'Guardado' : 'Guardar'}
              </button>

              <button
                type="button"
                onClick={() => onSkipGame(activeEntry.game.id)}
                className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-transparent px-3.5 py-2 text-xs font-medium text-[#6B685F] transition hover:bg-[#F3F1EA] hover:text-[#151514]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Ya lo jugué · Cambiar
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      )}
      </div>

      {/* Versión limpia optimizada para impresión / Guardar como PDF */}
      <div className="hidden print:block">
        <div className="border-b-2 border-[#151514] pb-4">
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#151514]">
              What Should I Play Now? · Top 5 Personalizado
            </h1>
            <span className="font-mono text-xs text-[#55524B]">
              {dateText}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#55524B]">
            Criterios: Mood {MOOD_CHIPS[answers.mood]} · Tiempo {SESSION_CHIPS[answers.session]} · Modo {SOCIAL_CHIPS[answers.social]}
          </p>
        </div>

        <div className="mt-5 space-y-4">
          {recommendations.map((entry, idx) => (
            <div
              key={entry.game.id}
              className="flex items-start gap-4 rounded-xl border border-[#DFDCD2] p-3.5 break-inside-avoid"
            >
              <img
                src={getSteamHeaderImage(entry.game.steamAppId)}
                alt={entry.game.title}
                className="h-20 w-40 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#151514]">
                    #0{idx + 1} · {entry.game.title}
                  </h2>
                  <span className="font-mono text-xs font-bold text-[#EA4C2B]">
                    {entry.matchScore}% MATCH
                  </span>
                </div>
                <p className="text-[11px] font-medium text-[#6B685F]">
                  {entry.game.developer} · {entry.game.year} · {entry.game.tags.slice(0, 2).join(' · ')}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#2E2D2A]">
                  {entry.game.synopsis}
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#6B685F]">
                  {getSteamStoreUrl(entry.game.steamAppId)}
                </p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 border-t border-[#E5E2D9] pt-3 text-center font-mono text-[10px] text-[#7A776F]">
          Generado en what-do-i-play-now.vercel.app el {dateText}
        </p>
      </div>

      <PosterExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        recommendations={recommendations}
        answers={answers}
        generatedAt={generatedAt}
        onNotify={onNotify}
      />
    </section>
  )
}
