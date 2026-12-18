import { motion, useMotionValue, useSpring } from 'motion/react'
import { useEffect, useState } from 'react'

type Mode = 'default' | 'link' | 'view' | 'cert' | 'drag' | 'hidden'

/**
 * Coastal compass cursor: a crisp cobalt center dot and a trailing compass-rose ring
 * with N/E/S/W ticks that subtly rotates along pointer motion, morphing into a signal
 * buoy badge ("Open" / "View") over projects and certificates. Mouse devices only.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false)
  const [mode, setMode] = useState<Mode>('default')
  const [pressed, setPressed] = useState(false)
  const [visible, setVisible] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const heading = useMotionValue(0)
  const ringX = useSpring(x, { stiffness: 420, damping: 34, mass: 0.6 })
  const ringY = useSpring(y, { stiffness: 420, damping: 34, mass: 0.6 })
  const smoothHeading = useSpring(heading, { stiffness: 180, damping: 24 })

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setEnabled(fine.matches)
    update()
    fine.addEventListener('change', update)
    return () => fine.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    root.classList.add('has-custom-cursor')

    let lastX = -1
    let lastY = -1
    let recheck = 0
    const readMode = (target: Element | null) => {
      const tagged = target?.closest<HTMLElement>('[data-cursor]')
      if (tagged) setMode((tagged.dataset.cursor as Mode) ?? 'default')
      else if (target?.closest('a, button, [role="button"], label, input, select')) setMode('link')
      else setMode('default')
    }
    const recheckAfter = (ms: number) => {
      window.clearTimeout(recheck)
      recheck = window.setTimeout(() => {
        if (lastX >= 0) readMode(document.elementFromPoint(lastX, lastY))
      }, ms)
    }
    const refresh = () => recheckAfter(120)

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (lastX >= 0) {
        const dx = e.clientX - lastX
        const dy = e.clientY - lastY
        if (dx * dx + dy * dy > 16) {
          heading.set((Math.atan2(dy, dx) * 180) / Math.PI * 0.18)
        }
      }
      x.set(e.clientX)
      y.set(e.clientY)
      lastX = e.clientX
      lastY = e.clientY
      setVisible(true)
      readMode(e.target instanceof Element ? e.target : null)
    }
    const onDown = () => setPressed(true)
    const onUp = () => {
      setPressed(false)
      recheckAfter(450)
    }
    const onLeave = () => setVisible(false)

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    document.addEventListener('mouseleave', onLeave)
    window.addEventListener('scroll', refresh, { passive: true })
    window.addEventListener('keyup', refresh)
    return () => {
      window.clearTimeout(recheck)
      window.removeEventListener('scroll', refresh)
      window.removeEventListener('keyup', refresh)
      root.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [enabled, heading, x, y])

  if (!enabled) return null

  const labelled = mode === 'view' || mode === 'cert' || mode === 'drag'
  const size = mode === 'link' ? 48 : labelled ? 80 : 36
  const hidden = !visible || mode === 'hidden'
  const label = mode === 'view' ? 'Open' : mode === 'cert' ? 'Cert' : 'Drag'

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[100] -mt-[3px] -ml-[3px] size-1.5 rounded-full bg-coral shadow-[0_0_0_1.5px_#ffffff]"
        style={{ x, y }}
        animate={{ opacity: hidden || labelled ? 0 : 1 }}
        transition={{ duration: 0.15 }}
      />
      <motion.div aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-[100]" style={{ x: ringX, y: ringY }}>
        <motion.div
          className={`relative flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[0.8125rem] font-bold tracking-tight ${
            labelled
              ? 'bg-coral text-white shadow-[0_10px_24px_-6px_rgb(229_62_48/0.55)]'
              : mode === 'link'
                ? 'border-2 border-cobalt bg-cobalt/10 backdrop-blur-[1px]'
                : 'border border-cobalt/65 bg-surface/20 shadow-[0_2px_8px_rgb(12_26_48/0.12)]'
          }`}
          animate={{ width: size, height: size, opacity: hidden ? 0 : 1, scale: pressed ? 0.85 : 1 }}
          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
        >
          {!labelled && (
            <motion.svg
              viewBox="0 0 36 36"
              className="absolute inset-0 size-full text-cobalt"
              style={{ rotate: smoothHeading }}
            >
              <line x1="18" y1="1.5" x2="18" y2="5.5" stroke="#e53e30" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="18" y1="30.5" x2="18" y2="34.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              <line x1="1.5" y1="18" x2="5.5" y2="18" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              <line x1="30.5" y1="18" x2="34.5" y2="18" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </motion.svg>
          )}
          {labelled && label}
        </motion.div>
      </motion.div>
    </>
  )
}
