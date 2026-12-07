import { useEffect, useRef, useState } from 'react'

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, select, textarea, label, [data-cursor="interactive"]'

/**
 * Circunferencia fluida impulsada por requestAnimationFrame (60/120fps sin re-renders).
 * Sigue automáticamente punteros de ratón o lápiz y se oculta en interacción táctil.
 */
export function SmoothCursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [pressed, setPressed] = useState(false)

  const targetRef = useRef({ x: -120, y: -120 })
  const currentRef = useRef({ x: -120, y: -120 })
  const initializedRef = useRef(false)
  const visibleRef = useRef(false)

  useEffect(() => {
    let rafId = 0

    const animate = () => {
      const target = targetRef.current
      const curr = currentRef.current

      curr.x += (target.x - curr.x) * 0.16
      curr.y += (target.y - curr.y) * 0.16

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${curr.x.toFixed(2)}px, ${curr.y.toFixed(2)}px, 0) translate(-50%, -50%)`
      }

      rafId = window.requestAnimationFrame(animate)
    }

    rafId = window.requestAnimationFrame(animate)

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        if (visibleRef.current) {
          visibleRef.current = false
          setVisible(false)
        }
        return
      }

      targetRef.current.x = e.clientX
      targetRef.current.y = e.clientY

      if (!initializedRef.current) {
        currentRef.current.x = e.clientX
        currentRef.current.y = e.clientY
        initializedRef.current = true
      }

      if (!visibleRef.current) {
        visibleRef.current = true
        setVisible(true)
      }

      const target = e.target as Element | null
      setHovering(Boolean(target?.closest(INTERACTIVE_SELECTOR)))
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') setPressed(true)
    }

    const onPointerUp = () => setPressed(false)

    const onLeave = () => {
      visibleRef.current = false
      setVisible(false)
      setHovering(false)
      setPressed(false)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    document.addEventListener('mouseleave', onLeave)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  const sizeClass = pressed
    ? 'h-7 w-7 border-[#FF5436]/90 bg-[#FF5436]/15'
    : hovering
      ? 'h-12 w-12 border-[#FF5436]/85 bg-[#FF5436]/[0.08] shadow-[0_0_24px_rgba(255,84,54,0.22)]'
      : 'h-9 w-9 border-white/45 bg-transparent shadow-[0_0_14px_rgba(255,255,255,0.06)]'

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="print:hidden pointer-events-none fixed left-0 top-0 z-[70] will-change-transform"
    >
      <div
        className={`rounded-full border transition-[width,height,opacity,border-color,background-color,box-shadow] duration-200 ease-out ${sizeClass} ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}
