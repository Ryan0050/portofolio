import { useCallback, useEffect, useRef, useState } from 'react'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=?<>'

/**
 * Text that briefly scrambles and resolves left to right when `run` is called.
 * The real text keeps the box size, so neighbours never shift.
 */
export function useScramble(text: string, duration = 420) {
  const [display, setDisplay] = useState(text)
  const frame = useRef(0)

  const run = useCallback(() => {
    cancelAnimationFrame(frame.current)
    const start = performance.now()
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const settled = Math.floor(progress * text.length)
      let out = text.slice(0, settled)
      for (let i = settled; i < text.length; i++) {
        out += text[i] === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
      }
      setDisplay(out)
      if (progress < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [text, duration])

  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  return [display, run] as const
}
