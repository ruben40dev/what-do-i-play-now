import { motion } from 'motion/react'
import { Bookmark, Play } from 'lucide-react'

interface HeaderProps {
  darkMode: boolean
  savedCount: number
  onOpenSaved: () => void
  onResetHome: () => void
}

export function Header({
  darkMode,
  savedCount,
  onOpenSaved,
  onResetHome,
}: HeaderProps) {
  return (
    <header
      className={`print:hidden sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-300 ${
        darkMode
          ? 'border-white/10 bg-[#090A0F]/80 text-white'
          : 'border-[#E5E2D9] bg-[#F8F7F4]/88 text-[#151514]'
      }`}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={onResetHome}
          className="group flex items-center gap-2.5 text-left transition-opacity duration-200 hover:opacity-85"
        >
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl shadow-xs transition-colors duration-200 ${
              darkMode
                ? 'border border-white/15 bg-white/10 text-[#FF6445]'
                : 'bg-[#151514] text-[#EA4C2B]'
            }`}
          >
            <Play className="h-4 w-4 fill-current" />
          </div>
          <div>
            <span
              className={`block text-sm font-bold tracking-tight sm:text-base ${
                darkMode ? 'text-white' : 'text-[#151514]'
              }`}
            >
              What Should I Play Now?
            </span>
            <span
              className={`hidden font-mono text-[10px] uppercase tracking-[0.18em] sm:block ${
                darkMode ? 'text-zinc-400' : 'text-[#78756E]'
              }`}
            >
              Recomendador de Steam
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenSaved}
          className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
            darkMode
              ? 'bg-white text-[#090A0F] hover:bg-zinc-200'
              : 'bg-[#151514] text-[#F8F7F4] hover:bg-[#2C2C2A]'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          <span>Guardados</span>
          {savedCount > 0 && (
            <motion.span
              key={savedCount}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              className="tabular-nums flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EA4C2B] px-1 text-[10px] font-bold text-white"
            >
              {savedCount}
            </motion.span>
          )}
        </button>
      </div>
    </header>
  )
}
