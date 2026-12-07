import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  Clock,
  Cpu,
  Feather,
  Flame,
  Gamepad2,
  Gauge,
  Ghost,
  Hourglass,
  Laptop,
  Repeat,
  Shield,
  Sparkles,
  Sun,
  Timer,
  Trophy,
  User,
  Users,
  Zap,
} from 'lucide-react'
import type {
  DifficultyLevel,
  DraftQuizAnswers,
  GenreCluster,
  MoodId,
  QuizAnswers,
  SessionLength,
  SocialMode,
  SpecTier,
} from '../types/game'
import { GENRE_SHORT_LABELS } from '../engine/labels'

interface QuizWizardProps {
  step: number
  answers: DraftQuizAnswers
  overlayOpen?: boolean
  isEditingFromResults?: boolean
  onStepChange: (step: number) => void
  onUpdateAnswers: (patch: Partial<DraftQuizAnswers>) => void
  onComplete: (finalAnswers: QuizAnswers) => void
  onBackToResults?: () => void
}

const MOOD_OPTIONS: Array<{
  id: MoodId
  label: string
  hint: string
  icon: typeof Zap
}> = [
  {
    id: 'action',
    label: 'Adrenalina y acción',
    hint: 'Combate fluido, reflejos y ritmo alto',
    icon: Zap,
  },
  {
    id: 'story',
    label: 'Sumergirme en una historia',
    hint: 'Narrativa potente, mundo y personajes',
    icon: BookOpen,
  },
  {
    id: 'chill',
    label: 'Relax total y desconectar',
    hint: 'Ritmo pausado, acogedor o exploración sin estrés',
    icon: Sun,
  },
  {
    id: 'brain',
    label: 'Pensar y resolver retos',
    hint: 'Puzles ingeniosos, deducción o estrategia',
    icon: Brain,
  },
  {
    id: 'addictive',
    label: 'Partidas rápidas y enganche',
    hint: 'Partidas cortas, sinergias y «una ronda más»',
    icon: Repeat,
  },
  {
    id: 'horror',
    label: 'Tensión o terror',
    hint: 'Misterio inquietante, sustos y atmósfera',
    icon: Ghost,
  },
]

const SESSION_OPTIONS: Array<{
  id: SessionLength
  label: string
  hint: string
  icon: typeof Clock
}> = [
  {
    id: 'short',
    label: '15 – 45 minutos',
    hint: 'Entrar, jugar una partida corta y listo',
    icon: Timer,
  },
  {
    id: 'medium',
    label: '1 – 2 horas',
    hint: 'Una buena tarde o noche para avanzar con calma',
    icon: Clock,
  },
  {
    id: 'long',
    label: 'Maratón / Fin de semana',
    hint: 'Quiero meterme en algo grande que me atrape horas',
    icon: Hourglass,
  },
]

const SOCIAL_OPTIONS: Array<{
  id: SocialMode
  label: string
  hint: string
  icon: typeof User
}> = [
  {
    id: 'solo',
    label: 'En solitario',
    hint: 'Experiencia individual a tu propio ritmo',
    icon: User,
  },
  {
    id: 'coop',
    label: 'Cooperativo con amigos',
    hint: 'Equipo, risas y partidas compartidas',
    icon: Users,
  },
  {
    id: 'competitive',
    label: 'Competitivo en línea',
    hint: 'Medirme contra otros jugadores',
    icon: Trophy,
  },
]

const DIFFICULTY_OPTIONS: Array<{
  id: DifficultyLevel
  label: string
  hint: string
  icon: typeof Shield
}> = [
  {
    id: 'easy',
    label: 'Accesible y tranquilo',
    hint: 'Disfrutar sin frustración ni picos difíciles',
    icon: Feather,
  },
  {
    id: 'balanced',
    label: 'Reto equilibrado',
    hint: 'Desafío justo que se siente gratificante',
    icon: Shield,
  },
  {
    id: 'hardcore',
    label: 'Exigente y técnico',
    hint: 'Dominar mecánicas a fondo y sudar cada logro',
    icon: Flame,
  },
]

const GENRE_OPTIONS: Array<{ id: GenreCluster; label: string }> = [
  { id: 'any', label: 'Sin preferencia (todos)' },
  { id: 'rpg', label: GENRE_SHORT_LABELS.rpg },
  { id: 'shooter', label: GENRE_SHORT_LABELS.shooter },
  { id: 'indie', label: GENRE_SHORT_LABELS.indie },
  { id: 'strategy', label: GENRE_SHORT_LABELS.strategy },
  { id: 'platformer', label: GENRE_SHORT_LABELS.platformer },
  { id: 'horror', label: GENRE_SHORT_LABELS.horror },
]

const SPEC_OPTIONS: Array<{
  id: SpecTier
  label: string
  hint: string
  icon: typeof Laptop
}> = [
  {
    id: 'modest',
    label: 'Modesto',
    hint: 'Portátil sencillo, gráfica integrada o PC veterano · Prioriza títulos ligeros y muy fluidos',
    icon: Laptop,
  },
  {
    id: 'portable',
    label: 'Portátil gaming o Steam Deck',
    hint: 'Pensado para jugar cómodo en portátil, Deck o consola de mano con buen rendimiento',
    icon: Gamepad2,
  },
  {
    id: 'balanced',
    label: 'Equilibrado',
    hint: 'PC de gama media actual · Mueve prácticamente todo con soltura y buena calidad',
    icon: Gauge,
  },
  {
    id: 'high',
    label: 'De calidad / Gama alta',
    hint: 'PC potente con gráfica dedicada · Sin techo gráfico: disfruta hasta de lo más exigente',
    icon: Cpu,
  },
]

const STEP_LABELS = ['Estado', 'Duración', 'Compañía', 'Reto', 'Estilos', 'Equipo']
const TOTAL_STEPS = 6

interface StudioOptionTileProps {
  shortcut: number
  label: string
  hint: string
  icon: typeof Zap
  selected: boolean
  onSelect: () => void
}

function StudioOptionTile({
  shortcut,
  label,
  hint,
  icon: Icon,
  selected,
  onSelect,
}: StudioOptionTileProps) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
      onClick={onSelect}
      aria-pressed={selected}
      className={`group relative flex min-h-[44px] w-full touch-manipulation items-start justify-between gap-4 rounded-xl border p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5436] ${
        selected
          ? 'border-[#FF5436] bg-[#FF5436]/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_0_1px_rgba(255,84,54,0.32)]'
          : 'border-white/[0.09] bg-[#11131A] hover:border-white/25 hover:bg-[#161923]'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <Icon
          className={`mt-0.5 h-5 w-5 shrink-0 transition-colors ${
            selected
              ? 'text-[#FF5436]'
              : 'text-zinc-400 group-hover:text-zinc-200'
          }`}
        />
        <div>
          <span className="block text-sm font-semibold text-white">{label}</span>
          <span className="mt-1 block text-xs leading-relaxed text-zinc-400">
            {hint}
          </span>
        </div>
      </div>

      <span
        className={`flex h-6 min-w-6 shrink-0 items-center justify-center rounded border px-1.5 font-mono text-[10px] font-semibold transition-colors ${
          selected
            ? 'border-[#FF5436] bg-[#FF5436] text-white'
            : 'border-white/10 bg-white/[0.03] text-zinc-500 group-hover:border-white/20 group-hover:text-zinc-300'
        }`}
      >
        {selected ? <Check className="h-3 w-3 stroke-[3]" /> : shortcut}
      </span>
    </motion.button>
  )
}

function isStepValid(stepIndex: number, answers: DraftQuizAnswers): boolean {
  switch (stepIndex) {
    case 0:
      return answers.mood !== null
    case 1:
      return answers.session !== null
    case 2:
      return answers.social !== null
    case 3:
      return answers.difficulty !== null
    case 4:
      return answers.genres.length > 0
    case 5:
      return answers.specs !== null
    default:
      return false
  }
}

function areAllStepsValid(answers: DraftQuizAnswers): answers is QuizAnswers {
  return (
    answers.mood !== null &&
    answers.session !== null &&
    answers.social !== null &&
    answers.difficulty !== null &&
    answers.genres.length > 0 &&
    answers.specs !== null
  )
}

export function QuizWizard({
  step,
  answers,
  overlayOpen = false,
  isEditingFromResults = false,
  onStepChange,
  onUpdateAnswers,
  onComplete,
  onBackToResults,
}: QuizWizardProps) {
  const canProceed = isStepValid(step, answers)
  const canFinishAnytime = areAllStepsValid(answers)
  const [genreHint, setGenreHint] = useState<string | null>(null)

  const toggleGenre = (genre: GenreCluster) => {
    if (genre === 'any') {
      setGenreHint(null)
      onUpdateAnswers({ genres: ['any'] })
      return
    }
    const current = answers.genres.filter((g) => g !== 'any')
    if (current.includes(genre)) {
      setGenreHint(null)
      const next = current.filter((g) => g !== genre)
      onUpdateAnswers({ genres: next.length > 0 ? next : ['any'] })
      return
    }
    if (current.length >= 2) {
      const replacedLabel = GENRE_SHORT_LABELS[current[0]]
      setGenreHint(`Máximo 2 estilos: sustituido «${replacedLabel}».`)
      onUpdateAnswers({ genres: [current[1], genre] })
      return
    }
    setGenreHint(null)
    onUpdateAnswers({ genres: [...current, genre] })
  }

  const submitFinal = () => {
    if (areAllStepsValid(answers)) {
      onComplete(answers)
    }
  }

  const handleNext = () => {
    if (!canProceed) return
    if (step < TOTAL_STEPS - 1) {
      onStepChange(step + 1)
      return
    }
    submitFinal()
  }

  const handlePrev = () => {
    if (step > 0) {
      onStepChange(step - 1)
    }
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (overlayOpen) return
      const target = e.target
      const insideInteractive =
        target instanceof HTMLElement &&
        Boolean(target.closest('button, a, input, select, textarea'))

      // Atajos numéricos 1..7 para selección rápida con teclado
      if (/^[1-7]$/.test(e.key)) {
        const index = Number(e.key) - 1
        if (step === 0 && MOOD_OPTIONS[index]) {
          onUpdateAnswers({ mood: MOOD_OPTIONS[index].id })
        } else if (step === 1 && SESSION_OPTIONS[index]) {
          onUpdateAnswers({ session: SESSION_OPTIONS[index].id })
        } else if (step === 2 && SOCIAL_OPTIONS[index]) {
          onUpdateAnswers({ social: SOCIAL_OPTIONS[index].id })
        } else if (step === 3 && DIFFICULTY_OPTIONS[index]) {
          onUpdateAnswers({ difficulty: DIFFICULTY_OPTIONS[index].id })
        } else if (step === 4 && GENRE_OPTIONS[index]) {
          toggleGenre(GENRE_OPTIONS[index].id)
        } else if (step === 5 && SPEC_OPTIONS[index]) {
          onUpdateAnswers({ specs: SPEC_OPTIONS[index].id })
        }
        return
      }

      if (e.key === 'ArrowLeft' && step > 0) {
        onStepChange(step - 1)
      } else if (e.key === 'ArrowRight' && !insideInteractive && isStepValid(step, answers)) {
        if (step < TOTAL_STEPS - 1) {
          onStepChange(step + 1)
        }
      } else if (
        e.key === 'Enter' &&
        !insideInteractive &&
        isStepValid(step, answers)
      ) {
        if (step < TOTAL_STEPS - 1) {
          onStepChange(step + 1)
        } else if (areAllStepsValid(answers)) {
          onComplete(answers)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const activeGenres = answers.genres.filter((g) => g !== 'any')

  return (
    <section className="print:hidden mx-auto flex w-full max-w-3xl flex-col px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="tabular-nums font-semibold text-[#FF5436]">
            {String(step + 1).padStart(2, '0')} / {String(TOTAL_STEPS).padStart(2, '0')}
          </span>
          <span className="text-zinc-500">·</span>
          <span className="uppercase tracking-[0.16em] text-zinc-300">
            {STEP_LABELS[step]}
          </span>
        </div>

        {isEditingFromResults && onBackToResults && (
          <button
            type="button"
            onClick={onBackToResults}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="h-3 w-3" />
            Volver al Top 5
          </button>
        )}
      </div>

      {/* Progreso segmentado estilo Linear/Figma */}
      <div className="mt-4 grid grid-cols-6 gap-2" aria-label="Pasos del test">
        {Array.from({ length: TOTAL_STEPS }, (_, idx) => {
          const isCurrent = idx === step
          const isDone = idx < step
          const canJump =
            isDone ||
            Array.from({ length: idx }, (__, prevIdx) =>
              isStepValid(prevIdx, answers)
            ).every(Boolean)
          return (
            <button
              key={idx}
              type="button"
              disabled={!canJump && !isCurrent}
              onClick={() => {
                if (!canJump) return
                onStepChange(idx)
              }}
              title={STEP_LABELS[idx]}
              aria-label={`Paso ${idx + 1}: ${STEP_LABELS[idx]}`}
              className={`group flex flex-col gap-1.5 text-left ${
                !canJump && !isCurrent ? 'cursor-default opacity-40' : 'cursor-pointer'
              }`}
            >
              <div
                className={`h-1 w-full rounded-full transition-colors duration-200 ${
                  isCurrent
                    ? 'bg-[#FF5436]'
                    : isDone
                      ? 'bg-white/60 group-hover:bg-white'
                      : canJump
                        ? 'bg-white/25 group-hover:bg-white/45'
                        : 'bg-white/10'
                }`}
              />
            </button>
          )
        })}
      </div>

      <div className="mt-8">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                ¿Qué te apetece jugar hoy?
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                Elige el tono de experiencia que mejor encaja con este momento.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {MOOD_OPTIONS.map((option, idx) => (
                  <StudioOptionTile
                    key={option.id}
                    shortcut={idx + 1}
                    label={option.label}
                    hint={option.hint}
                    icon={option.icon}
                    selected={answers.mood === option.id}
                    onSelect={() => onUpdateAnswers({ mood: option.id })}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                ¿Cuánto tiempo tienes para jugar?
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                Calibramos la recomendación para que encaje en tu sesión real.
              </p>

              <div className="mt-6 space-y-3">
                {SESSION_OPTIONS.map((option, idx) => (
                  <StudioOptionTile
                    key={option.id}
                    shortcut={idx + 1}
                    label={option.label}
                    hint={option.hint}
                    icon={option.icon}
                    selected={answers.session === option.id}
                    onSelect={() => onUpdateAnswers({ session: option.id })}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                ¿Cómo prefieres jugar?
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                Solo, en equipo con amigos o compitiendo en línea.
              </p>

              <div className="mt-6 space-y-3">
                {SOCIAL_OPTIONS.map((option, idx) => (
                  <StudioOptionTile
                    key={option.id}
                    shortcut={idx + 1}
                    label={option.label}
                    hint={option.hint}
                    icon={option.icon}
                    selected={answers.social === option.id}
                    onSelect={() => onUpdateAnswers({ social: option.id })}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                ¿Qué nivel de reto buscas?
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                Desde desconectar sin presión hasta un desafío exigente.
              </p>

              <div className="mt-6 space-y-3">
                {DIFFICULTY_OPTIONS.map((option, idx) => (
                  <StudioOptionTile
                    key={option.id}
                    shortcut={idx + 1}
                    label={option.label}
                    hint={option.hint}
                    icon={option.icon}
                    selected={answers.difficulty === option.id}
                    onSelect={() => onUpdateAnswers({ difficulty: option.id })}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  ¿Qué géneros te llaman más?
                </h2>
                <span className="tabular-nums font-mono text-xs font-semibold text-[#FF5436]">
                  {activeGenres.length === 0
                    ? 'SIN FILTRO'
                    : `${activeGenres.length}/2 ELEGIDOS`}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-zinc-400">
                Elige hasta 2 estilos favoritos o déjalo sin preferencia.
              </p>

              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {GENRE_OPTIONS.map((option, idx) => {
                  const active = answers.genres.includes(option.id)
                  return (
                    <motion.button
                      key={option.id}
                      type="button"
                      whileTap={{ scale: 0.985 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                      onClick={() => toggleGenre(option.id)}
                      aria-pressed={active}
                      className={`flex min-h-[44px] touch-manipulation items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5436] ${
                        active
                          ? 'border-[#FF5436] bg-[#FF5436]/[0.1] text-white'
                          : 'border-white/[0.09] bg-[#11131A] text-zinc-300 hover:border-white/25 hover:bg-[#161923] hover:text-white'
                      }`}
                    >
                      <span>{option.label}</span>
                      <span
                        className={`flex h-6 min-w-6 items-center justify-center rounded border px-1.5 font-mono text-[10px] ${
                          active
                            ? 'border-[#FF5436] bg-[#FF5436] text-white'
                            : 'border-white/10 bg-white/[0.03] text-zinc-500'
                        }`}
                      >
                        {active ? <Check className="h-3 w-3 stroke-[3]" /> : idx + 1}
                      </span>
                    </motion.button>
                  )
                })}
              </div>

              {genreHint && (
                <p
                  role="status"
                  aria-live="polite"
                  className="mt-3 font-mono text-xs text-[#FF8A70]"
                >
                  {genreHint}
                </p>
              )}
            </motion.div>
          )}

          {step === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                ¿Qué tan potente es tu equipo?
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                Ajustamos las propuestas a lo que tu ordenador mueve con fluidez.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {SPEC_OPTIONS.map((option, idx) => (
                  <StudioOptionTile
                    key={option.id}
                    shortcut={idx + 1}
                    label={option.label}
                    hint={option.hint}
                    icon={option.icon}
                    selected={answers.specs === option.id}
                    onSelect={() => onUpdateAnswers({ specs: option.id })}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-6">
        {step > 0 ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handlePrev}
            className="inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-lg border border-white/12 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-zinc-300 transition hover:border-white/25 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Anterior
          </motion.button>
        ) : (
          <div aria-hidden="true" />
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          {!canProceed && (
            <span className="hidden font-mono text-[11px] text-zinc-500 sm:inline">
              Elige una opción para continuar
            </span>
          )}

          {isEditingFromResults &&
            canFinishAnytime &&
            step < TOTAL_STEPS - 1 && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={submitFinal}
                className="inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-lg bg-[#FF5436] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#ff664b] sm:text-sm"
              >
                <Sparkles className="h-4 w-4" />
                Ver resultados
              </motion.button>
            )}

          <motion.button
            type="button"
            whileTap={canProceed ? { scale: 0.97 } : undefined}
            onClick={handleNext}
            disabled={!canProceed}
            className={`inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-lg px-6 py-2.5 text-xs font-bold transition sm:text-sm ${
              !canProceed
                ? 'cursor-not-allowed border border-white/[0.06] bg-white/[0.04] text-zinc-600'
                : step === TOTAL_STEPS - 1
                  ? 'bg-[#FF5436] text-white shadow-[0_8px_24px_rgba(255,84,54,0.28)] hover:bg-[#ff664b]'
                  : 'bg-white text-[#090A0E] shadow-[0_8px_20px_rgba(255,255,255,0.12)] hover:bg-zinc-200'
            }`}
          >
            {step === TOTAL_STEPS - 1 ? (
              <>
                <Sparkles className="h-4 w-4" />
                Ver resultados
              </>
            ) : (
              <>
                Siguiente
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </motion.button>
        </div>
      </div>
    </section>
  )
}
