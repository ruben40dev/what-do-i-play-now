import { useEffect, useState } from 'react'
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

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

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
          className="print:hidden fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] border border-[#E5E2D9] bg-[#F8F7F4] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5E2D9] bg-white px-6 py-4">
              <div>
                <h2 className="text-base font-bold text-[#151514] sm:text-lg">
                  Descargar tu Top 5
                </h2>
                <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#6B685F]">
                  <Calendar className="h-3.5 w-3.5 text-[#EA4C2B]" />
                  {formatResultDateLong(generatedAt)} · {formatResultTime(generatedAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ventana de descarga"
                className="rounded-full p-2 text-[#5C5952] transition-colors hover:bg-[#F3F1EA] hover:text-[#151514]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-[#DFDCD2] bg-[#08090E] shadow-lg">
                {rendering ? (
                  <div className="flex aspect-[1200/1360] flex-col items-center justify-center gap-3 text-zinc-400">
                    <Loader2 className="h-6 w-6 animate-spin text-[#FF6445]" />
                    <span className="font-mono text-xs">
                      Generando póster en alta resolución...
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

            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E5E2D9] bg-white px-6 py-4">
              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDCD2] bg-white px-4 py-2.5 text-xs font-semibold text-[#151514] transition-colors hover:border-[#151514]"
              >
                {copiedText ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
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
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDCD2] bg-[#FAF9F6] px-4 py-2.5 text-xs font-semibold text-[#151514] transition-colors hover:border-[#151514] hover:bg-white"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Guardar PDF
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={rendering || !posterUrl}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EA4C2B] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#d54021] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Download className="h-3.5 w-3.5" />
                  Descargar póster PNG
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
