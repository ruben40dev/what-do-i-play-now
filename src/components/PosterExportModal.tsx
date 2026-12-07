import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Calendar,
  Check,
  Copy,
  Download,
  Loader2,
  Printer,
  X,
} from 'lucide-react'
import type { QuizAnswers, ScoredGame } from '../types/game'
import { useDialogAccessibility } from '../hooks/useDialogAccessibility'
import {
  buildShareSummaryText,
  formatDateFileStamp,
  formatResultDateLong,
  formatResultTime,
  renderTopPosterDataUrl,
} from '../utils/posterExport'

interface PosterExportModalProps {
  isOpen: boolean
  onClose: () => void
  recommendations: ScoredGame[]
  answers: QuizAnswers
  generatedAt: Date
  onNotify: (message: string) => void
}

export function PosterExportModal({
  isOpen,
  onClose,
  recommendations,
  answers,
  generatedAt,
  onNotify,
}: PosterExportModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)
  useDialogAccessibility(isOpen, modalRef, onClose)

  const [result, setResult] = useState<{
    key: string
    url: string | null
    error: boolean
  } | null>(null)
  const [copiedText, setCopiedText] = useState(false)

  const renderKey = `${recommendations.map((r) => r.game.id).join(',')}-${generatedAt.getTime()}`
  const isCurrentReady = result?.key === renderKey
  const rendering = isOpen && !isCurrentReady
  const posterUrl = isCurrentReady && !result.error ? result.url : null
  const renderError = isCurrentReady && result.error

  useEffect(() => {
    if (!isOpen || isCurrentReady) return
    let cancelled = false

    renderTopPosterDataUrl(recommendations, answers, generatedAt)
      .then((url) => {
        if (!cancelled) {
          setResult({ key: renderKey, url, error: false })
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResult({ key: renderKey, url: null, error: true })
        }
      })

    return () => {
      cancelled = true
    }
  }, [isOpen, isCurrentReady, renderKey, recommendations, answers, generatedAt])

  const handleDownloadPng = () => {
    if (!posterUrl) return
    const link = document.createElement('a')
    link.href = posterUrl
    link.download = `what-should-i-play-now-top5-${formatDateFileStamp(generatedAt)}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    onNotify('Póster PNG descargado')
  }

  const handlePrintPdf = () => {
    onClose()
    window.setTimeout(() => {
      window.print()
    }, 220)
  }

  const handleCopyText = async () => {
    const text = buildShareSummaryText(recommendations, answers, generatedAt)
    try {
      await navigator.clipboard.writeText(text)
      setCopiedText(true)
      onNotify('Top 5 copiado al portapapeles')
      window.setTimeout(() => setCopiedText(false), 2000)
    } catch {
      onNotify('No se pudo copiar al portapapeles')
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="print:hidden fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="poster-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#11131A] text-white shadow-2xl outline-none"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div>
                <h2
                  id="poster-modal-title"
                  className="text-base font-bold text-white sm:text-lg"
                >
                  Exportar tu Top 5
                </h2>
                <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-400">
                  <Calendar className="h-3.5 w-3.5 text-[#FF5436]" />
                  {formatResultDateLong(generatedAt)} · {formatResultTime(generatedAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ventana de descarga"
                className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/[0.08] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#0A0B0F] p-5 sm:p-6">
              <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-white/10 bg-[#08090E] shadow-lg">
                {rendering ? (
                  <div className="flex aspect-[1200/1360] flex-col items-center justify-center gap-3 text-zinc-400">
                    <Loader2 className="h-6 w-6 animate-spin text-[#FF5436]" />
                    <span className="font-mono text-xs">
                      Renderizando póster PNG HD...
                    </span>
                  </div>
                ) : renderError || !posterUrl ? (
                  <div className="flex aspect-[4/3] flex-col items-center justify-center p-6 text-center text-zinc-300">
                    <p className="text-sm font-medium">
                      No se pudo generar la vista previa PNG.
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Puedes guardarlo en PDF o copiar el resumen en texto.
                    </p>
                  </div>
                ) : (
                  <img
                    src={posterUrl}
                    alt="Vista previa del póster de tu Top 5"
                    className="h-auto w-full object-contain"
                  />
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/[0.08] px-6 py-4">
              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-white/30 hover:text-white"
              >
                {copiedText ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copiar texto
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-white/30 hover:text-white"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Guardar PDF
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={rendering || !posterUrl}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF5436] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#ff664b] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Download className="h-3.5 w-3.5" />
                  Descargar PNG
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
