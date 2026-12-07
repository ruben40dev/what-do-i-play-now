import type { QuizAnswers, ScoredGame } from '../types/game'
import { getSteamHeaderImage, getSteamStoreUrl } from '../engine/recommend'
import { formatFullCriteriaLine } from '../engine/labels'

export function formatResultDateLong(date: Date): string {
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatResultTime(date: Date): string {
  return new Intl.DateTimeFormat('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatDateFileStamp(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function buildShareSummaryText(
  recommendations: ScoredGame[],
  answers: QuizAnswers,
  generatedAt: Date
): string {
  const dateText = `${formatResultDateLong(generatedAt)} · ${formatResultTime(generatedAt)}`
  const lines = [
    `What Should I Play Now? — Mi Top 5 (${dateText})`,
    `Perfil: ${formatFullCriteriaLine(answers)}`,
    '',
    ...recommendations.map(
      (entry, idx) =>
        `#${String(idx + 1).padStart(2, '0')} ${entry.game.title} (${entry.fitTier === 'alternative' ? 'Alternativa cercana' : `${entry.matchScore}% afinidad`}) · ${entry.game.sessionLabel}\n${entry.game.synopsis}\nSteam: ${getSteamStoreUrl(entry.game.steamAppId)}`
    ),
    '',
    'Generado en https://what-do-i-play-now.vercel.app',
  ]
  return lines.join('\n')
}

function loadCorsImage(src: string, timeoutMs = 4500): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    let settled = false

    const finish = (result: HTMLImageElement | null) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(result)
    }

    const timer = window.setTimeout(() => finish(null), timeoutMs)
    img.onload = () => finish(img)
    img.onerror = () => finish(null)
    img.src = src
  })
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawCoverImageCropped(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const targetRatio = dw / dh
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight)
  let sx = 0
  let sy = 0
  let sw = img.naturalWidth
  let sh = img.naturalHeight

  if (imgRatio > targetRatio) {
    sw = img.naturalHeight * targetRatio
    sx = (img.naturalWidth - sw) / 2
  } else {
    sh = img.naturalWidth / targetRatio
    sy = (img.naturalHeight - sh) / 2
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh)
}

export async function renderTopPosterDataUrl(
  recommendations: ScoredGame[],
  answers: QuizAnswers,
  generatedAt: Date
): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready
  }

  const width = 1200
  const height = 1360
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('No se pudo inicializar el lienzo de exportación.')
  }

  const covers = await Promise.all(
    recommendations.slice(0, 5).map((entry) =>
      loadCorsImage(getSteamHeaderImage(entry.game.steamAppId))
    )
  )

  // Fondo oscuro editorial con glows suaves
  ctx.fillStyle = '#08090E'
  ctx.fillRect(0, 0, width, height)

  const coralGlow = ctx.createRadialGradient(
    width * 0.5,
    180,
    20,
    width * 0.5,
    180,
    560
  )
  coralGlow.addColorStop(0, 'rgba(234, 76, 43, 0.22)')
  coralGlow.addColorStop(1, 'rgba(8, 9, 14, 0)')
  ctx.fillStyle = coralGlow
  ctx.fillRect(0, 0, width, height)

  const indigoGlow = ctx.createRadialGradient(
    width * 0.15,
    height * 0.88,
    20,
    width * 0.15,
    height * 0.88,
    520
  )
  indigoGlow.addColorStop(0, 'rgba(99, 102, 241, 0.14)')
  indigoGlow.addColorStop(1, 'rgba(8, 9, 14, 0)')
  ctx.fillStyle = indigoGlow
  ctx.fillRect(0, 0, width, height)

  // Marco interior sutil
  drawRoundedRect(ctx, 36, 36, width - 72, height - 72, 34)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
  ctx.lineWidth = 2
  ctx.stroke()

  const padX = 76
  const innerW = width - padX * 2

  // Pill superior izquierdo
  drawRoundedRect(ctx, padX, 78, 300, 36, 18)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.fillStyle = '#FF6445'
  ctx.beginPath()
  ctx.arc(padX + 20, 96, 4.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.font = '600 13px "JetBrains Mono", monospace'
  ctx.fillStyle = '#E4E4E7'
  ctx.fillText('TOP 5 PERSONALIZADO · STEAM', padX + 34, 101)

  // Sello de fecha arriba a la derecha
  const dateString = `${formatResultDateLong(generatedAt)} · ${formatResultTime(generatedAt)}`
  ctx.font = '500 14px "JetBrains Mono", monospace'
  const dateLabelWidth = ctx.measureText(dateString).width + 38
  const dateBoxX = width - padX - dateLabelWidth
  drawRoundedRect(ctx, dateBoxX, 78, dateLabelWidth, 36, 18)
  ctx.fillStyle = 'rgba(255, 100, 69, 0.14)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 100, 69, 0.35)'
  ctx.stroke()
  ctx.fillStyle = '#FF8A70'
  ctx.fillText(dateString, dateBoxX + 19, 101)

  // Título principal
  ctx.font = '800 54px "Plus Jakarta Sans", sans-serif'
  const brandPrefix = 'What Should I '
  ctx.fillStyle = '#FFFFFF'
  ctx.fillText(brandPrefix, padX, 178)
  const prefixW = ctx.measureText(brandPrefix).width
  ctx.font = 'italic 400 60px "Instrument Serif", Georgia, serif'
  ctx.fillStyle = '#FF6445'
  ctx.fillText('Play Now?', padX + prefixW, 178)

  // Perfil elegido
  ctx.font = '500 16px "Plus Jakarta Sans", sans-serif'
  ctx.fillStyle = '#A1A1AA'
  let profileLine = `Perfil: ${formatFullCriteriaLine(answers)}`
  while (profileLine.length > 10 && ctx.measureText(profileLine).width > innerW) {
    profileLine = `${profileLine.slice(0, -2).trimEnd()}…`
  }
  ctx.fillText(profileLine, padX, 218)

  // Divisor superior
  const divGrad = ctx.createLinearGradient(padX, 246, padX + innerW, 246)
  divGrad.addColorStop(0, 'rgba(255, 100, 69, 0.7)')
  divGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0.14)')
  divGrad.addColorStop(1, 'rgba(255, 255, 255, 0.02)')
  ctx.fillStyle = divGrad
  ctx.fillRect(padX, 246, innerW, 1.5)

  // Tarjetas #01 al #05 limpias y compactas (sin sinopsis cortadas)
  const startY = 274
  const cardH = 176
  const gap = 20

  recommendations.slice(0, 5).forEach((entry, idx) => {
    const cardY = startY + idx * (cardH + gap)
    const isTopOne = idx === 0

    drawRoundedRect(ctx, padX, cardY, innerW, cardH, 24)
    ctx.fillStyle = isTopOne ? '#141724' : '#10121B'
    ctx.fill()
    ctx.strokeStyle = isTopOne
      ? 'rgba(255, 100, 69, 0.45)'
      : 'rgba(255, 255, 255, 0.08)'
    ctx.lineWidth = isTopOne ? 2 : 1.5
    ctx.stroke()

    // Carátula redondeada a la izquierda
    const coverX = padX + 18
    const coverY = cardY + 18
    const coverW = 300
    const coverH = 140

    ctx.save()
    drawRoundedRect(ctx, coverX, coverY, coverW, coverH, 14)
    ctx.clip()
    const loadedImg = covers[idx]
    if (loadedImg) {
      drawCoverImageCropped(ctx, loadedImg, coverX, coverY, coverW, coverH)
    } else {
      const fbGrad = ctx.createLinearGradient(
        coverX,
        coverY,
        coverX + coverW,
        coverY + coverH
      )
      fbGrad.addColorStop(0, entry.game.accentColor)
      fbGrad.addColorStop(1, '#11131C')
      ctx.fillStyle = fbGrad
      ctx.fillRect(coverX, coverY, coverW, coverH)
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '700 20px "Plus Jakarta Sans", sans-serif'
      ctx.fillText(entry.game.title, coverX + 18, coverY + 78, coverW - 36)
    }
    ctx.restore()

    // Contorno fino alrededor de la carátula
    drawRoundedRect(ctx, coverX, coverY, coverW, coverH, 14)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'
    ctx.lineWidth = 1
    ctx.stroke()

    // Contenido a la derecha de la carátula
    const textX = coverX + coverW + 26
    const textW = padX + innerW - 24 - textX

    // Badge puesto #0X
    drawRoundedRect(ctx, textX, coverY + 2, 58, 28, 14)
    ctx.fillStyle = isTopOne ? '#FFFFFF' : 'rgba(255, 255, 255, 0.10)'
    ctx.fill()
    ctx.font = '700 13px "JetBrains Mono", monospace'
    ctx.fillStyle = isTopOne ? '#090A0F' : '#F4F4F5'
    ctx.fillText(`#${String(idx + 1).padStart(2, '0')}`, textX + 16, coverY + 20)

    // Badge afinidad
    const matchLabel =
      entry.fitTier === 'alternative'
        ? 'ALTERNATIVA'
        : `${entry.matchScore}% AFINIDAD`
    ctx.font = '700 12px "JetBrains Mono", monospace'
    const matchBadgeW = Math.round(ctx.measureText(matchLabel).width) + 26
    drawRoundedRect(ctx, textX + 68, coverY + 2, matchBadgeW, 28, 14)
    ctx.fillStyle = entry.fitTier === 'alternative' ? '#3F3F46' : '#EA4C2B'
    ctx.fill()
    ctx.fillStyle = '#FFFFFF'
    ctx.fillText(matchLabel, textX + 81, coverY + 20)

    // Año + desarrollador a la derecha
    const metaRight = `${entry.game.developer} · ${entry.game.year}`
    ctx.font = '500 13px "JetBrains Mono", monospace'
    ctx.fillStyle = '#A1A1AA'
    const metaW = ctx.measureText(metaRight).width
    if (metaW < textW - (68 + matchBadgeW + 18)) {
      ctx.fillText(metaRight, textX + textW - metaW, coverY + 20)
    }

    // Título del juego
    ctx.font = '700 29px "Plus Jakarta Sans", sans-serif'
    ctx.fillStyle = '#FFFFFF'
    let gameTitle = entry.game.title
    while (gameTitle.length > 3 && ctx.measureText(gameTitle).width > textW) {
      gameTitle = `${gameTitle.slice(0, -2).trimEnd()}…`
    }
    ctx.fillText(gameTitle, textX, coverY + 68)

    // Etiquetas temáticas (sin duraciones ambiguas)
    ctx.font = '500 15px "Plus Jakarta Sans", sans-serif'
    ctx.fillStyle = '#FF8A70'
    const themeSubtitle = entry.game.tags.slice(0, 2).join('  ·  ')
    ctx.fillText(themeSubtitle, textX, coverY + 98, textW)

    // Pills de coincidencia y etiquetas sin texto cortado
    const pills = entry.reasons.slice(0, 2)
    let pillCursorX = textX
    const pillY = coverY + 114
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif'
    for (const pill of pills) {
      const pillW = Math.round(ctx.measureText(pill).width) + 24
      if (pillCursorX + pillW > textX + textW) break
      drawRoundedRect(ctx, pillCursorX, pillY, pillW, 26, 13)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'
      ctx.lineWidth = 1
      ctx.stroke()
      ctx.fillStyle = '#D4D4D8'
      ctx.fillText(pill, pillCursorX + 12, pillY + 17.5)
      pillCursorX += pillW + 8
    }
  })

  // Footer inferior del póster
  const footerY = height - 74
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
  ctx.fillRect(padX, footerY - 26, innerW, 1)

  ctx.font = '600 15px "JetBrains Mono", monospace'
  ctx.fillStyle = '#E4E4E7'
  ctx.fillText('what-do-i-play-now.vercel.app', padX, footerY)

  ctx.font = '500 14px "JetBrains Mono", monospace'
  ctx.fillStyle = '#71717A'
  const rightFooter = `Generado el ${formatResultDateLong(generatedAt)}`
  const rightFooterW = ctx.measureText(rightFooter).width
  ctx.fillText(rightFooter, padX + innerW - rightFooterW, footerY)

  return canvas.toDataURL('image/png')
}
