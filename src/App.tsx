import { useState, useMemo, useEffect, useRef } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'motion/react'
import { CheckCircle2, Sparkles } from 'lucide-react'
import { GAMES } from './data/games'
import { getTopRecommendations } from './engine/recommend'
import type { DraftQuizAnswers, QuizAnswers } from './types/game'
import { Header } from './components/Header'
import { IntroLanding } from './components/IntroLanding'
import { CatalogView } from './components/CatalogView'
import { QuizWizard } from './components/QuizWizard'
import { ResultsView } from './components/ResultsView'
import { SavedDrawer } from './components/SavedDrawer'
import { SmoothCursor } from './components/SmoothCursor'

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
  const [view, setView] = useState<'landing' | 'quiz' | 'analyzing' | 'results' | 'catalog'>(
    'landing'
  )
  const [step, setStep] = useState(0)
  const [isEditingFromResults, setIsEditingFromResults] = useState(false)
  const [draftAnswers, setDraftAnswers] = useState<DraftQuizAnswers>(
    EMPTY_DRAFT_ANSWERS
  )
  const [answers, setAnswers] = useState<QuizAnswers>(DEFAULT_ANSWERS)
  const [generatedAt, setGeneratedAt] = useState<Date>(() => new Date())
  const [excludedIds, setExcludedIds] = useState<string[]>([])

  const analyzeTimerRef = useRef<number | null>(null)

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

  const clearAnalyzeTimer = () => {
    if (analyzeTimerRef.current !== null) {
      window.clearTimeout(analyzeTimerRef.current)
      analyzeTimerRef.current = null
    }
  }

  useEffect(() => clearAnalyzeTimer, [])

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
    clearAnalyzeTimer()
    setIsEditingFromResults(false)
    setDraftAnswers(EMPTY_DRAFT_ANSWERS)
    setStep(0)
    setView('quiz')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCompleteQuiz = (finalAnswers: QuizAnswers) => {
    clearAnalyzeTimer()
    const now = new Date()
    setAnswers(finalAnswers)
    setDraftAnswers(finalAnswers)
    setGeneratedAt(now)
    setExcludedIds([])
    setIsEditingFromResults(false)
    setView('analyzing')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    analyzeTimerRef.current = window.setTimeout(() => {
      analyzeTimerRef.current = null
      setView('results')
    }, 460)
  }

  const handleToggleSave = (gameId: string) => {
    const alreadySaved = savedIds.includes(gameId)
    setSavedIds((prev) =>
      alreadySaved ? prev.filter((id) => id !== gameId) : [...prev, gameId]
    )
    setToast(
      alreadySaved ? 'Eliminado de tu lista' : 'Guardado en «Mi lista»'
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

  const handleRestoreExcluded = () => {
    setExcludedIds([])
    setGeneratedAt(new Date())
    setToast('Recomendaciones originales restauradas')
  }

  const handleResetHome = () => {
    clearAnalyzeTimer()
    setIsEditingFromResults(false)
    setView('landing')
    setStep(0)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-studio-grid flex min-h-screen flex-col bg-[#090A0E] text-[#F5F5F7] selection:bg-[#FF5436] selection:text-white">
        <SmoothCursor />
        <Header
          savedCount={savedIds.length}
          onOpenSaved={() => setIsSavedOpen(true)}
          onResetHome={handleResetHome}
        />

        <main className="flex flex-1 flex-col justify-center">
          <AnimatePresence mode="wait">
            {view === 'landing' && (
              <motion.div
                key="landing-view"
                className="print:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              >
                <IntroLanding
                  onStartQuiz={handleStartQuiz}
                  onOpenCatalog={() => {
                    clearAnalyzeTimer()
                    setView('catalog')
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                />
              </motion.div>
            )}

            {view === 'catalog' && (
              <motion.div
                key="catalog-view"
                className="print:hidden"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              >
                <CatalogView
                  savedIds={savedIds}
                  onToggleSave={handleToggleSave}
                  onBackHome={handleResetHome}
                  onStartQuiz={handleStartQuiz}
                />
              </motion.div>
            )}

            {view === 'quiz' && (
              <motion.div
                key="quiz-view"
                className="print:hidden"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              >
                <QuizWizard
                  step={step}
                  answers={draftAnswers}
                  overlayOpen={isSavedOpen}
                  isEditingFromResults={isEditingFromResults}
                  onStepChange={setStep}
                  onUpdateAnswers={(patch) =>
                    setDraftAnswers((prev) => ({ ...prev, ...patch }))
                  }
                  onComplete={handleCompleteQuiz}
                  onCancelHome={handleResetHome}
                  onBackToResults={() => {
                    setIsEditingFromResults(false)
                    setView('results')
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                />
              </motion.div>
            )}

            {view === 'analyzing' && (
              <motion.div
                key="analyzing-view"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="print:hidden mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
                  className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-[#11131A] text-[#FF5436]"
                >
                  <Sparkles className="h-5 w-5" />
                </motion.div>
                <h2 className="mt-5 text-xl font-bold tracking-tight text-white">
                  Calibrando tu Top 5...
                </h2>
                <p className="mt-1.5 font-mono text-xs text-zinc-400">
                  Evaluando {GAMES.length} títulos de Steam
                </p>
              </motion.div>
            )}

            {view === 'results' && (
              <motion.div
                key="results-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24 }}
              >
                <ResultsView
                  recommendations={recommendations}
                  answers={answers}
                  generatedAt={generatedAt}
                  excludedCount={excludedIds.length}
                  overlayOpen={isSavedOpen}
                  savedIds={savedIds}
                  onToggleSave={handleToggleSave}
                  onSkipGame={handleSkipGame}
                  onRestoreExcluded={handleRestoreExcluded}
                  onEditStep={(targetStep) => {
                    clearAnalyzeTimer()
                    setIsEditingFromResults(true)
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

        <footer className="print:hidden border-t border-white/[0.08] py-5 text-xs text-zinc-500">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
            <span>
              <strong className="font-semibold text-zinc-300">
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
                className="font-semibold text-zinc-200 underline decoration-[#FF5436]/60 underline-offset-4 transition hover:text-[#FF5436]"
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
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="print:hidden fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-white/15 bg-[#151822] px-4 py-2.5 text-xs font-semibold text-white shadow-2xl"
            >
              <CheckCircle2 className="h-4 w-4 text-[#FF5436]" />
              <span>{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  )
}
