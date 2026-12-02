import { motion, AnimatePresence } from 'motion/react'
import { Bookmark, ExternalLink, Trash2, X } from 'lucide-react'
import type { GameItem } from '../types/game'
import { getSteamStoreUrl } from '../engine/recommend'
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
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="print:hidden fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col bg-[#F8F7F4] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5E2D9] px-6 py-5">
              <div className="flex items-center gap-2">
                <Bookmark className="h-5 w-5 text-[#EA4C2B]" />
                <h2 className="text-lg font-bold text-[#151514]">
                  Lista para jugar ({savedGames.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar guardados"
                className="rounded-full p-2 text-[#5C5952] transition hover:bg-[#E9E6DD]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {savedGames.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ECEAE2] text-[#78756E]">
                    <Bookmark className="h-6 w-6" />
                  </div>
                  <p className="mt-4 text-base font-bold text-[#151514]">
                    Aún no has guardado juegos
                  </p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#6B685F]">
                    Guarda cualquiera de tus recomendaciones del Top 5 para tenerla a mano la próxima vez que abras Steam.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedGames.map((game) => (
                    <div
                      key={game.id}
                      className="flex items-center gap-3.5 rounded-2xl border border-[#E5E2D9] bg-white p-3"
                    >
                      <GameCover
                        steamAppId={game.steamAppId}
                        title={game.title}
                        accentColor={game.accentColor}
                        className="h-16 w-24 shrink-0 rounded-xl"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-[#151514]">
                          {game.title}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-[#6B685F]">
                          {game.developer} · {game.year}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <a
                            href={getSteamStoreUrl(game.steamAppId)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#EA4C2B] hover:underline"
                          >
                            Ver en Steam
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveSaved(game.id)}
                        aria-label={`Quitar ${game.title}`}
                        className="rounded-full p-2 text-[#8C897F] transition hover:bg-[#F3F1EA] hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
