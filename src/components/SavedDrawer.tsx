import { useRef } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Bookmark, ExternalLink, Trash2, X } from 'lucide-react'
import type { GameItem } from '../types/game'
import { getSteamStoreUrl } from '../engine/recommend'
import { useDialogAccessibility } from '../hooks/useDialogAccessibility'
import { GameCover } from './GameCover'

interface SavedDrawerProps {
  isOpen: boolean
  onClose: () => void
  savedGames: GameItem[]
  onRemoveSaved: (gameId: string) => void
}

export function SavedDrawer({
  isOpen,
  onClose,
  savedGames,
  onRemoveSaved,
}: SavedDrawerProps) {
  const panelRef = useRef<HTMLElement>(null)
  useDialogAccessibility(isOpen, panelRef, onClose)

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="print:hidden fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs"
        >
          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="saved-drawer-title"
            tabIndex={-1}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 240, mass: 0.9 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0D0F16] text-white shadow-2xl outline-none"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <Bookmark className="h-4 w-4 text-[#FF5436]" />
                <h2
                  id="saved-drawer-title"
                  className="text-base font-bold text-white"
                >
                  Mi lista ({savedGames.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar mi lista"
                className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {savedGames.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-400">
                    <Bookmark className="h-5 w-5" />
                  </div>
                  <p className="mt-4 text-sm font-bold text-white">
                    Tu lista está vacía
                  </p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-zinc-400">
                    Guarda cualquiera de tus recomendaciones del Top 5 para tenerla a mano la próxima vez que abras Steam.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence initial={false}>
                    {savedGames.map((game) => (
                      <motion.div
                        key={game.id}
                        layout="position"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 28 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-center gap-3.5 rounded-xl border border-white/[0.08] bg-[#131620] p-3"
                      >
                        <GameCover
                          steamAppId={game.steamAppId}
                          title={game.title}
                          accentColor={game.accentColor}
                          className="h-14 w-24 shrink-0 rounded-lg"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-bold text-white">
                            {game.title}
                          </h3>
                          <p className="mt-0.5 font-mono text-[10px] text-zinc-400">
                            {game.developer} · {game.year}
                          </p>
                          <div className="mt-1.5 flex items-center gap-2">
                            <a
                              href={getSteamStoreUrl(game.steamAppId)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF7A63] hover:underline"
                            >
                              Ver en Steam
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveSaved(game.id)}
                          aria-label={`Quitar ${game.title} de mi lista`}
                          className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/[0.06] hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
