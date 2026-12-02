import { useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  Clock,
  Coffee,
  Cpu,
  Flame,
  Gamepad,
  Ghost,
  Laptop,
  Repeat,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Users,
  User,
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

interface QuizWizardProps {
  step: number
  answers: DraftQuizAnswers
  onStepChange: (step: number) => void
  onUpdateAnswers: (patch: Partial<DraftQuizAnswers>) => void
  onComplete: (finalAnswers: QuizAnswers) => void
  onCancelHome: () => void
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
    hint: 'Ritmo tranquilo, cozy o exploración sin estrés',
    icon: Coffee,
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
    hint: 'Roguelikes, sinergias y "una partida más"',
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
}> = [
  {
    id: 'short',
    label: '15 – 45 minutos',
    hint: 'Entrar, jugar una partida corta y listo',
  },
  {
    id: 'medium',
    label: '1 – 2 horas',
    hint: 'Una buena tarde o noche para avanzar con calma',
  },
  {
    id: 'long',
    label: 'Maratón / Fin de semana',
    hint: 'Quiero meterme en algo grande que me atrape horas',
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
    label: 'Competitivo online',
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
    icon: Coffee,
  },
  {
    id: 'balanced',
    label: 'Reto equilibrado',
    hint: 'Desafío justo que se siente gratificante',
    icon: Shield,
  },
  {
    id: 'hardcore',
    label: 'Exigente / Hardcore',
    hint: 'Aprender mecánicas a fondo y sudar cada logro',
    icon: Flame,
  },
]

const GENRE_OPTIONS: Array<{ id: GenreCluster; label: string }> = [
  { id: 'any', label: 'Sin preferencia (todos)' },
  { id: 'rpg', label: 'RPG / Aventura' },
  { id: 'shooter', label: 'Acción / Shooter' },
  { id: 'indie', label: 'Indie / Creativo' },
  { id: 'strategy', label: 'Estrategia / Gestión' },
  { id: 'platformer', label: 'Plataformas / Metroidvania' },
  { id: 'horror', label: 'Terror / Suspense' },
]

const SPEC_OPTIONS: Array<{
  id: SpecTier
  label: string
  hint: string
  icon: typeof Laptop
}> = [
  {
    id: 'light',
    label: 'PC modesto / Portátil / Steam Deck',
    hint: 'Prioriza juegos ligeros y súper fluidos',
    icon: Laptop,
  },
  {
    id: 'standard',
    label: 'PC Gaming / Consola actual',
    hint: 'Sin límites gráficos: cualquier título vale',
    icon: Cpu,
  },
]

const TOTAL_STEPS = 6

interface ChoiceCardProps {
  label: string
  hint: string
  icon: typeof Zap
  selected: boolean
  onSelect: () => void
}

function ChoiceCard({
  label,
  hint,
  icon: Icon,
  selected,
  onSelect,
}: ChoiceCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`group flex w-full items-center justify-between gap-3.5 rounded-2xl border p-4 text-left transition-colors duration-200 active:bg-[#F4F1EA] ${
        selected
          ? 'border-[#EA4C2B] bg-[#FFF5F2] ring-2 ring-[#EA4C2B]/15'
          : 'border-[#E6E3DA] bg-[#FAF9F6] hover:border-[#BDB7A9] hover:bg-white'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${
            selected
              ? 'bg-[#EA4C2B] text-white'
              : 'bg-white text-[#3F3D37] shadow-2xs group-hover:bg-[#FFF5F2] group-hover:text-[#EA4C2B]'
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <span className="block text-sm font-bold text-[#151514]">{label}</span>
          <span className="mt-0.5 block text-xs text-[#6B685F]">{hint}</span>
        </div>
      </div>

      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
          selected
            ? 'border-[#EA4C2B] bg-[#EA4C2B] text-white'
            : 'border-[#D5D1C7] bg-white group-hover:border-[#EA4C2B]/60'
        }`}
      >
        {selected && <Check className="h-3 w-3 stroke-[3]" />}
      </span>
    </button>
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

export function QuizWizard({
  step,
  answers,
  onStepChange,
  onUpdateAnswers,
  onComplete,
  onCancelHome,
}: QuizWizardProps) {
  const progress = ((step + 1) / TOTAL_STEPS) * 100
  const canProceed = isStepValid(step, answers)

  const toggleGenre = (genre: GenreCluster) => {
    if (genre === 'any') {
      onUpdateAnswers({ genres: ['any'] })
      return
    }
    const current = answers.genres.filter((g) => g !== 'any')
    if (current.includes(genre)) {
      const next = current.filter((g) => g !== genre)
      onUpdateAnswers({ genres: next.length > 0 ? next : ['any'] })
      return
    }
    const next = current.length >= 2 ? [current[1], genre] : [...current, genre]
    onUpdateAnswers({ genres: next })
  }

  const handleNext = () => {
    if (!canProceed) return
    if (step < TOTAL_STEPS - 1) {
      onStepChange(step + 1)
      return
    }
    if (
      answers.mood &&
      answers.session &&
      answers.social &&
      answers.difficulty &&
      answers.specs
    ) {
      onComplete({
        mood: answers.mood,
        session: answers.session,
        social: answers.social,
        difficulty: answers.difficulty,
        genres: answers.genres,
        specs: answers.specs,
      })
    }
  }

  const handlePrev = () => {
    if (step > 0) {
      onStepChange(step - 1)
    } else {
      onCancelHome()
    }
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && step > 0) {
        onStepChange(step - 1)
      }
      if (e.key === 'Enter' && isStepValid(step, answers)) {
        if (step < TOTAL_STEPS - 1) {
          onStepChange(step + 1)
        } else if (
          answers.mood &&
          answers.session &&
          answers.social &&
          answers.difficulty &&
          answers.specs
        ) {
          onComplete({
            mood: answers.mood,
            session: answers.session,
            social: answers.social,
            difficulty: answers.difficulty,
            genres: answers.genres,
            specs: answers.specs,
          })
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [step, answers, onStepChange, onComplete])

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-5 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDCD2] bg-white px-3.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#5C5952] shadow-2xs">
          <Gamepad className="h-3.5 w-3.5 text-[#EA4C2B]" />
          6 preguntas rápidas · Elige y pulsa Siguiente
        </span>
      </div>

      <div className="rounded-[2rem] border border-[#E5E2D9] bg-white p-6 shadow-[0_18px_50px_rgba(21,21,20,0.06)] sm:p-9">
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono text-xs font-semibold text-[#7A776F]">
            PASO 0{step + 1} / 0{TOTAL_STEPS}
          </span>

          <div className="flex items-center gap-1.5" aria-label="Pasos del test">
            {Array.from({ length: TOTAL_STEPS }, (_, idx) => {
              const isCurrent = idx === step
              const canJump =
                idx < step ||
                Array.from({ length: idx }, (__, prevIdx) =>
                  isStepValid(prevIdx, answers)
                ).every(Boolean)
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!canJump && !isCurrent}
                  onClick={() => canJump && onStepChange(idx)}
                  aria-label={`Ir al paso ${idx + 1}`}
                  className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-[10px] font-bold transition-colors duration-200 ${
                    isCurrent
                      ? 'bg-[#EA4C2B] text-white'
                      : canJump
                        ? 'bg-[#F3F1EA] text-[#151514] hover:bg-[#E5E2D9]'
                        : 'cursor-default bg-[#FAF9F6] text-[#B9B5AA]'
                  }`}
                >
                  {idx + 1}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
          <motion.div
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-[#EA4C2B]"
          />
        </div>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7"
            >
              <h2 className="text-2xl font-bold tracking-tight text-[#151514] sm:text-3xl">
                ¿Qué te apetece jugar hoy?
              </h2>
              <p className="mt-1 text-sm text-[#6B685F]">
                Elige el tipo de experiencia que buscas en este momento.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {MOOD_OPTIONS.map((option) => (
                  <ChoiceCard
                    key={option.id}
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
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7"
            >
              <h2 className="text-2xl font-bold tracking-tight text-[#151514] sm:text-3xl">
                ¿Cuánto tiempo tienes para jugar?
              </h2>
              <p className="mt-1 text-sm text-[#6B685F]">
                Ajustamos la recomendación para que encaje en tu sesión.
              </p>

              <div className="mt-6 space-y-3">
                {SESSION_OPTIONS.map((option) => (
                  <ChoiceCard
                    key={option.id}
                    label={option.label}
                    hint={option.hint}
                    icon={Clock}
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
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7"
            >
              <h2 className="text-2xl font-bold tracking-tight text-[#151514] sm:text-3xl">
                ¿Cómo prefieres jugar?
              </h2>
              <p className="mt-1 text-sm text-[#6B685F]">
                Solo, en equipo con amigos o compitiendo online.
              </p>

              <div className="mt-6 space-y-3">
                {SOCIAL_OPTIONS.map((option) => (
                  <ChoiceCard
                    key={option.id}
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
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7"
            >
              <h2 className="text-2xl font-bold tracking-tight text-[#151514] sm:text-3xl">
                ¿Qué nivel de reto buscas?
              </h2>
              <p className="mt-1 text-sm text-[#6B685F]">
                Desde desconectar tranquilo hasta un desafío exigente.
              </p>

              <div className="mt-6 space-y-3">
                {DIFFICULTY_OPTIONS.map((option) => (
                  <ChoiceCard
                    key={option.id}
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
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-2xl font-bold tracking-tight text-[#151514] sm:text-3xl">
                  ¿Qué géneros te llaman más?
                </h2>
                <Swords className="hidden h-5 w-5 text-[#EA4C2B] sm:block" />
              </div>
              <p className="mt-1 text-sm text-[#6B685F]">
                Elige hasta 2 estilos favoritos o déjalo sin preferencia.
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5">
                {GENRE_OPTIONS.map((option) => {
                  const active = answers.genres.includes(option.id)
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => toggleGenre(option.id)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
                        active
                          ? 'border-[#151514] bg-[#151514] text-white shadow-sm'
                          : 'border-[#E5E2D9] bg-[#FAF9F6] text-[#3B3934] hover:border-[#BDB7A9] hover:bg-white'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5 text-[#EA4C2B]" />}
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7"
            >
              <h2 className="text-2xl font-bold tracking-tight text-[#151514] sm:text-3xl">
                ¿En qué equipo vas a jugar?
              </h2>
              <p className="mt-1 text-sm text-[#6B685F]">
                Para priorizar títulos que corran fluidos en tu dispositivo.
              </p>

              <div className="mt-6 space-y-3">
                {SPEC_OPTIONS.map((option) => (
                  <ChoiceCard
                    key={option.id}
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

        {/* Barra inferior fija de navegación en los 6 pasos */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#EEECE4] pt-5">
          <button
            type="button"
            onClick={handlePrev}
            className="inline-flex items-center gap-2 rounded-full border border-[#DFDCD2] bg-white px-4 py-2.5 text-xs font-semibold text-[#44423C] transition-colors duration-200 hover:border-[#151514] hover:text-[#151514]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {step === 0 ? 'Portada' : 'Anterior'}
          </button>

          <div className="flex items-center gap-3">
            {!canProceed && (
              <span className="hidden text-xs text-[#8C897F] sm:inline">
                Selecciona una opción
              </span>
            )}
            <button
              type="button"
              onClick={handleNext}
              disabled={!canProceed}
              className={`inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold transition-colors duration-200 sm:text-sm ${
                !canProceed
                  ? 'cursor-not-allowed bg-[#EAE7DF] text-[#9E9B91]'
                  : step === TOTAL_STEPS - 1
                    ? 'bg-[#EA4C2B] text-white shadow-md hover:bg-[#d54021]'
                    : 'bg-[#151514] text-white shadow-sm hover:bg-[#2E2E2B]'
              }`}
            >
              {step === TOTAL_STEPS - 1 ? (
                <>
                  <Sparkles className="h-4 w-4" />
                  Ver mi Top 5
                </>
              ) : (
                <>
                  Siguiente
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
