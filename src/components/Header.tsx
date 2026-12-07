import { motion } from 'motion/react'
import { Bookmark } from 'lucide-react'
import { GAMES } from '../data/games'
import { BrandMark } from './BrandMark'

interface HeaderProps {
  savedCount: number
  onOpenSaved: () => void
  onResetHome: () => void
}

export function Header({
  savedCount,
  onOpenSaved,
  onResetHome,
}: HeaderProps) {
  return (
    <header className="print:hidden sticky top-0 z-40 border-b border-white/[0.08] bg-[#090A0E]/85 text-[#F5F5F7] backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={onResetHome}
          className="group flex items-center gap-3 rounded-lg text-left transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF5436]"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-[#FF5436] transition-transform duration-300 group-hover:scale-105">
            <BrandMark className="h-5 w-5" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-sm font-bold tracking-tight text-white sm:text-[15px]">
              What Should I Play Now?
            </span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 md:inline">
              · {GAMES.length} Steam
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenSaved}
          className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-xs font-semibold text-zinc-100 transition hover:border-white/25 hover:bg-white/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5436]"
        >
          <Bookmark className="h-3.5 w-3.5 text-[#FF5436]" />
          <span>Mi lista</span>
          {savedCount > 0 && (
            <motion.span
              key={savedCount}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              className="tabular-nums flex h-4 min-w-4 items-center justify-center rounded bg-[#FF5436] px-1 font-mono text-[10px] font-bold text-white"
            >
              {savedCount}
            </motion.span>
          )}
        </button>
      </div>
    </header>
  )
}
