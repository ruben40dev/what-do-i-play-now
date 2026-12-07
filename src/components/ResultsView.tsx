import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Laptop,
  RefreshCw,
  RotateCcw,
  Undo2,
} from 'lucide-react'
import type { QuizAnswers, ScoredGame } from '../types/game'
import { getSteamHeaderImage, getSteamStoreUrl } from '../engine/recommend'
import {
  DIFFICULTY_SHORT_LABELS,
  MOOD_SHORT_LABELS,
  SESSION_SHORT_LABELS,
  SOCIAL_SHORT_LABELS,
  SPEC_SHORT_LABELS,
  formatFullCriteriaLine,
  formatGenresSummary,
} from '../engine/labels'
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
  excludedCount: number
  overlayOpen?: boolean
  savedIds: string[]
  onToggleSave: (gameId: string) => void
  onSkipGame: (gameId: string) => void
  onRestoreExcluded: () => void
  onEditStep: (step: number) => void
  onRestart: () => void
  onNotify: (message: string) => void
}

export function ResultsView({
  recommendations,
  answers,
  generatedAt,
  excludedCount,
  overlayOpen = false,
  savedIds,
  onToggleSave,
  onSkipGame,
  onRestoreExcluded,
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

  const criteriaChips: Array<{ label: string; value: string; step: number }> = [
    { label: 'Estado', value: MOOD_SHORT_LABELS[answers.mood], step: 0 },
    { label: 'Tiempo', value: SESSION_SHORT_LABELS[answers.session], step: 1 },
    { label: 'Modo', value: SOCIAL_SHORT_LABELS[answers.social], step: 2 },
    { label: 'Reto', value: DIFFICULTY_SHORT_LABELS[answers.difficulty], step: 3 },
    { label: 'Estilo', value: formatGenresSummary(answers.genres), step: 4 },
    { label: 'Equipo', value: SPEC_SHORT_LABELS[answers.specs], step: 5 },
  ]

  return (
    <section className="relative mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="print:hidden">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col gap-5 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-400">
              Top 5 calibrado · {dateText}
            </p>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Tu selección para jugar hoy
            </h1>

            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
              {criteriaChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => onEditStep(chip.step)}
                  title={`Editar ${chip.label.toLowerCase()}`}
                  className="rounded-md border border-white/10 bg-[#11131A] px-2.5 py-1 text-xs text-zinc-400 transition hover:border-[#FF5436]/60 hover:text-white"
                >
                  {chip.label}:{' '}
                  <span className="font-semibold text-zinc-100">{chip.value}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-end">
            <button
              type="button"
              onClick={() => setIsExportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF5436] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#ff664b]"
            >
              <Download className="h-3.5 w-3.5" />
              Descargar Top 5
            </button>

            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#11131A] px-4 py-2.5 text-xs font-semibold text-zinc-200 transition hover:border-white/30 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Repetir test
            </button>
          </div>
        </motion.div>

        {/* Escenario Coverflow 3D con iluminación ambiental sutil del juego activo */}
        <div className="relative mt-7">
          {activeEntry && (
            <div
              aria-hidden="true"
              style={{
                background: `radial-gradient(ellipse 55% 65% at 50% 50%, ${activeEntry.game.accentColor}2E 0%, transparent 72%)`,
              }}
              className="pointer-events-none absolute inset-x-0 -top-6 h-[320px] transition-all duration-700"
            />
          )}

          <div className="relative flex h-[205px] items-center justify-center overflow-hidden select-none sm:h-[295px]">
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
                const isHidden = absOffset > 2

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
                    ? 0.62
                    : absOffset === 2
                      ? 0.28
                      : 0
                const rotateY = offset * -14
                const translatePercent =
                  offset === 0
                    ? 0
                    : offset > 0
                      ? 66 + (absOffset - 1) * 52
                      : -(66 + (absOffset - 1) * 52)
                const zIndex = 30 - absOffset * 10
                const rankLabel = `#${String(idx + 1).padStart(2, '0')}`

                return (
                  <motion.button
                    key={entry.game.id}
                    type="button"
                    tabIndex={isHidden ? -1 : 0}
                    aria-hidden={isHidden}
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Ver puesto ${rankLabel}: ${entry.game.title}`}
                    initial={false}
                    animate={{
                      x: `${translatePercent}%`,
                      scale,
                      opacity,
                      rotateY,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 210,
                      damping: 26,
                      mass: 0.9,
                    }}
                    style={{
                      zIndex,
                      transformStyle: 'preserve-3d',
                      pointerEvents: isHidden ? 'none' : 'auto',
                    }}
                    className={`absolute w-[78%] max-w-[460px] overflow-hidden rounded-2xl border text-left transition-shadow duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF5436] ${
                      isCenter
                        ? 'border-white/25 shadow-[0_28px_70px_rgba(0,0,0,0.72)]'
                        : 'border-white/10 shadow-[0_14px_30px_rgba(0,0,0,0.45)]'
                    }`}
                  >
                    <div className="relative aspect-[460/215] w-full bg-[#151822]">
                      <GameCover
                        steamAppId={entry.game.steamAppId}
                        title={entry.game.title}
                        accentColor={entry.game.accentColor}
                        priority={idx < 3}
                        className="h-full w-full"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/25" />

                      <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold backdrop-blur-md ${
                            isCenter
                              ? 'bg-white text-[#090A0E]'
                              : 'bg-black/65 text-zinc-200'
                          }`}
                        >
                          {rankLabel}
                        </span>
                        {isCenter && (
                          <span
                            className={`tabular-nums rounded-md px-2 py-0.5 font-mono text-[11px] font-bold text-white backdrop-blur-md ${
                              entry.fitTier === 'alternative'
                                ? 'bg-zinc-800/90'
                                : 'bg-[#FF5436]'
                            }`}
                          >
                            {entry.fitTier === 'alternative'
                              ? 'Alternativa'
                              : `${entry.matchScore}% afinidad`}
                          </span>
                        )}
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
              className="absolute left-2 z-40 flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#11131A]/90 text-white backdrop-blur-md transition hover:border-white/35 disabled:opacity-25 sm:left-4"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={goNext}
              disabled={safeIndex >= recommendations.length - 1}
              aria-label="Siguiente juego"
              className="absolute right-2 z-40 flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#11131A]/90 text-white backdrop-blur-md transition hover:border-white/35 disabled:opacity-25 sm:right-4"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Selector horizontal limpio con indicador inferior animado */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1 border-b border-white/[0.08]">
            {recommendations.map((entry, idx) => {
              const active = idx === safeIndex
              const rankLabel = String(idx + 1).padStart(2, '0')
              return (
                <button
                  key={entry.game.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-current={active ? 'true' : undefined}
                  className={`relative inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium transition ${
                    active ? 'text-white' : 'text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      active ? 'text-[#FF5436]' : 'text-zinc-600'
                    }`}
                  >
                    {rankLabel}
                  </span>
                  <span className="hidden max-w-[140px] truncate sm:inline">
                    {entry.game.title}
                  </span>
                  {active && (
                    <motion.span
                      layoutId="activeRankTab"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-x-2 bottom-0 h-[2px] bg-[#FF5436]"
                    />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Panel editorial de dos columnas para el juego seleccionado */}
        {activeEntry && (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeEntry.game.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 grid overflow-hidden rounded-xl border border-white/[0.09] bg-[#11131A] lg:grid-cols-12"
            >
              <div className="p-6 sm:p-8 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] text-zinc-400">
                  <span className="font-bold text-[#FF5436]">
                    PUESTO #{String(safeIndex + 1).padStart(2, '0')}
                  </span>
                  <span>·</span>
                  <span>{activeEntry.game.developer}</span>
                  <span>·</span>
                  <span>{activeEntry.game.year}</span>
                </div>

                <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  {activeEntry.game.title}
                </h2>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-zinc-200">
                    <Clock className="h-3.5 w-3.5 text-[#FF5436]" />
                    {activeEntry.game.sessionLabel}
                  </span>
                  {activeEntry.game.specs === 'light' && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
                      <Laptop className="h-3.5 w-3.5" />
                      Ligero · Deck / Portátil
                    </span>
                  )}
                  {activeEntry.game.freeToPlay && (
                    <span className="rounded-md border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                      Gratis en Steam
                    </span>
                  )}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {activeEntry.game.synopsis}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-2">
                  {activeEntry.game.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs text-zinc-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between border-t border-white/[0.08] bg-[#0D0F16]/60 p-6 sm:p-8 lg:col-span-5 lg:border-l lg:border-t-0">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono uppercase tracking-[0.16em] text-zinc-400">
                      {activeEntry.fitTier === 'alternative'
                        ? 'Alternativa cercana'
                        : 'Índice de afinidad'}
                    </span>
                    <span className="tabular-nums font-mono text-sm font-bold text-white">
                      {activeEntry.fitTier === 'alternative'
                        ? 'Parcial'
                        : `${activeEntry.matchScore}%`}
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <motion.div
                      key={activeEntry.game.id}
                      initial={{ width: 0 }}
                      animate={{ width: `${activeEntry.matchScore}%` }}
                      transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                      className={`h-full rounded-full ${
                        activeEntry.fitTier === 'alternative'
                          ? 'bg-zinc-500'
                          : 'bg-[#FF5436]'
                      }`}
                    />
                  </div>

                  <p className="mt-6 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                    Por qué encaja hoy
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {activeEntry.reasons.length > 0 ? (
                      activeEntry.reasons.map((reason) => (
                        <li
                          key={reason}
                          className="flex items-center gap-2 text-xs font-medium text-zinc-200"
                        >
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#FF5436]" />
                          {reason}
                        </li>
                      ))
                    ) : (
                      <li className="text-xs text-zinc-400">
                        Propuesta destacada por afinidad parcial en tu perfil.
                      </li>
                    )}
                  </ul>
                </div>

                <div className="mt-7 space-y-2.5 border-t border-white/[0.08] pt-5">
                  <div className="flex gap-2">
                    <a
                      href={getSteamStoreUrl(activeEntry.game.steamAppId)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-[#090A0E] transition hover:bg-zinc-200"
                    >
                      Abrir en Steam
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => onToggleSave(activeEntry.game.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-semibold transition ${
                        savedIds.includes(activeEntry.game.id)
                          ? 'border-[#FF5436] bg-[#FF5436]/15 text-[#FF8A70]'
                          : 'border-white/15 bg-white/[0.04] text-zinc-200 hover:border-white/30'
                      }`}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${
                          savedIds.includes(activeEntry.game.id) ? 'fill-current' : ''
                        }`}
                      />
                      {savedIds.includes(activeEntry.game.id) ? 'Guardado' : 'Guardar'}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onSkipGame(activeEntry.game.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Ya lo jugué · Cambiar por otro
                    </button>

                    {excludedCount > 0 && (
                      <button
                        type="button"
                        onClick={onRestoreExcluded}
                        className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400 transition hover:text-[#FF5436]"
                      >
                        <Undo2 className="h-3.5 w-3.5" />
                        Restaurar ({excludedCount})
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Versión optimizada para impresión / Guardar como PDF */}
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
            Criterios: {formatFullCriteriaLine(answers)}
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
                crossOrigin="anonymous"
                className="h-20 w-40 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#151514]">
                    #{String(idx + 1).padStart(2, '0')} · {entry.game.title}
                  </h2>
                  <span className="font-mono text-xs font-bold text-[#EA4C2B]">
                    {entry.fitTier === 'alternative'
                      ? 'Alternativa'
                      : `${entry.matchScore}% afinidad`}
                  </span>
                </div>
                <p className="text-[11px] font-medium text-[#5C5952]">
                  {entry.game.developer} · {entry.game.year} · {entry.game.sessionLabel} · {entry.game.tags.slice(0, 2).join(' · ')}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#2E2D2A]">
                  {entry.game.synopsis}
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#5C5952]">
                  {getSteamStoreUrl(entry.game.steamAppId)}
                </p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 border-t border-[#E5E2D9] pt-3 text-center font-mono text-[10px] text-[#5C5952]">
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
