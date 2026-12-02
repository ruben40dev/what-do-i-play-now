import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { CheckCircle2, Sparkles } from 'lucide-react'
import { GAMES } from './data/games'
import { getTopRecommendations } from './engine/recommend'
import type { DraftQuizAnswers, QuizAnswers } from './types/game'
import { Header } from './components/Header'
import { IntroLanding } from './components/IntroLanding'
import { QuizWizard } from './components/QuizWizard'
import { ResultsView } from './components/ResultsView'
import { SavedDrawer } from './components/SavedDrawer'

const DEFAULT_ANSWERS: QuizAnswers = {
  mood: 'action',
  session: 'medium',
  social: 'solo',
  difficulty: 'balanced',
  genres: ['any'],
  specs: 'standard',
}

const EMPTY_DRAFT_ANSWERS: DraftQuizAnswers = {
  mood: null,
  session: null,
  social: null,
  difficulty: null,
  genres: ['any'],
  specs: null,
}

const SAVED_STORAGE_KEY = 'what-should-i-play-now-saved-v1'
const LEGACY_SAVED_STORAGE_KEY = 'what-do-i-play-now-saved-v1'

export default function App() {
  const [view, setView] = useState<'landing' | 'quiz' | 'analyzing' | 'results'>('landing')
  const [step, setStep] = useState(0)
  const [draftAnswers, setDraftAnswers] = useState<DraftQuizAnswers>(EMPTY_DRAFT_ANSWERS)
  const [answers, setAnswers] = useState<QuizAnswers>(DEFAULT_ANSWERS)
  const [generatedAt, setGeneratedAt] = useState<Date>(() => new Date())
  const [excludedIds, setExcludedIds] = useState<string[]>([])

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw =
        localStorage.getItem(SAVED_STORAGE_KEY) ??
        localStorage.getItem(LEGACY_SAVED_STORAGE_KEY)
      return raw ? (JSON.parse(raw) as string[]) : []
    } catch {
      return []
    }
  })
  const [isSavedOpen, setIsSavedOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds))
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSavedOpen) {
        setIsSavedOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isSavedOpen])

  const recommendations = useMemo(
    () =>
      getTopRecommendations(answers, {
        excludeIds: excludedIds,
        limit: 5,
      }),
    [answers, excludedIds]
  )

  const savedGames = useMemo(
    () => GAMES.filter((g) => savedIds.includes(g.id)),
    [savedIds]
  )

  const handleStartQuiz = () => {
    setDraftAnswers(EMPTY_DRAFT_ANSWERS)
    setStep(0)
    setView('quiz')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCompleteQuiz = (finalAnswers: QuizAnswers) => {
    setAnswers(finalAnswers)
    setDraftAnswers(finalAnswers)
    setGeneratedAt(new Date())
    setExcludedIds([])
    setView('analyzing')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setTimeout(() => {
      setView('results')
    }, 550)
  }

  const handleToggleSave = (gameId: string) => {
    const alreadySaved = savedIds.includes(gameId)
    setSavedIds((prev) =>
      alreadySaved ? prev.filter((id) => id !== gameId) : [...prev, gameId]
    )
    setToast(
      alreadySaved ? 'Eliminado de tu lista' : 'Guardado en "Para jugar luego"'
    )
  }

  const handleSkipGame = (gameId: string) => {
    const nextExcluded = [...excludedIds, gameId]
    setGeneratedAt(new Date())
    if (GAMES.length - nextExcluded.length < 5) {
      setExcludedIds([gameId])
      setToast('Catálogo refrescado con nuevas opciones')
    } else {
      setExcludedIds(nextExcluded)
      setToast('Cambiado por otra recomendación')
    }
  }

  const handleResetHome = () => {
    setView('landing')
    setStep(0)
    setExcludedIds([])
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const isDarkLanding = view === 'landing'

  return (
    <div
      className={`flex min-h-screen flex-col transition-colors duration-300 selection:bg-[#EA4C2B] selection:text-white ${
        isDarkLanding
          ? 'bg-[#090A0F] text-[#F8F7F4]'
          : 'bg-dots-subtle bg-[#F8F7F4] text-[#151514]'
      }`}
    >
      <Header
        darkMode={isDarkLanding}
        savedCount={savedIds.length}
        onOpenSaved={() => setIsSavedOpen(true)}
        onResetHome={handleResetHome}
      />

      <main className="flex flex-1 flex-col justify-center">
        <AnimatePresence mode="wait">
          {view === 'landing' && (
            <motion.div
              key="landing-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
            >
              <IntroLanding onStartQuiz={handleStartQuiz} />
            </motion.div>
          )}

          {view === 'quiz' && (
            <motion.div
              key="quiz-view"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <QuizWizard
                step={step}
                answers={draftAnswers}
                onStepChange={setStep}
                onUpdateAnswers={(patch) =>
                  setDraftAnswers((prev) => ({ ...prev, ...patch }))
                }
                onComplete={handleCompleteQuiz}
                onCancelHome={handleResetHome}
              />
            </motion.div>
          )}

          {view === 'analyzing' && (
            <motion.div
              key="analyzing-view"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#151514] text-[#EA4C2B] shadow-lg"
              >
                <Sparkles className="h-6 w-6" />
              </motion.div>
              <h2 className="mt-5 text-2xl font-bold tracking-tight text-[#151514]">
                Buscando tu Top 5 ideal...
              </h2>
              <p className="mt-1.5 text-sm text-[#6B685F]">
                Cruzando tus preferencias entre {GAMES.length} títulos.
              </p>
            </motion.div>
          )}

          {view === 'results' && (
            <motion.div
              key="results-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <ResultsView
                recommendations={recommendations}
                answers={answers}
                generatedAt={generatedAt}
                overlayOpen={isSavedOpen}
                savedIds={savedIds}
                onToggleSave={handleToggleSave}
                onSkipGame={handleSkipGame}
                onEditStep={(targetStep) => {
                  setDraftAnswers(answers)
                  setStep(targetStep)
                  setView('quiz')
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                onRestart={handleStartQuiz}
                onNotify={setToast}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer
        className={`print:hidden border-t py-6 text-center text-xs transition-colors duration-300 ${
          isDarkLanding
            ? 'border-white/10 bg-[#090A0F] text-zinc-400'
            : 'border-[#E5E2D9] bg-[#F4F2EC]/80 text-[#6B685F]'
        }`}
      >
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <span>
            <strong className={isDarkLanding ? 'text-white' : 'text-[#151514]'}>
              What Should I Play Now?
            </strong>{' '}
            · {GAMES.length} títulos
          </span>
          <span>
            Desarrollado por{' '}
            <a
              href="https://ruben-fuego.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className={`font-semibold underline decoration-[#EA4C2B]/60 underline-offset-4 hover:text-[#EA4C2B] ${
                isDarkLanding ? 'text-white' : 'text-[#151514]'
              }`}
            >
              Rubén Fuego
            </a>
          </span>
        </div>
      </footer>

      <SavedDrawer
        isOpen={isSavedOpen}
        onClose={() => setIsSavedOpen(false)}
        savedGames={savedGames}
        onRemoveSaved={(id) => handleToggleSave(id)}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className="print:hidden fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#151514] px-5 py-2.5 text-xs font-semibold text-white shadow-xl"
          >
            <CheckCircle2 className="h-4 w-4 text-[#EA4C2B]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
