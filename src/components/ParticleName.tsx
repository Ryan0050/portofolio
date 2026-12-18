import { useEffect, useRef } from 'react'

const FONT = '"Outfit"'
const BUCKETS = 24

type RGB = [number, number, number]

function buildPaletteRGB(stops: [number, RGB][]): RGB[] {
  return Array.from({ length: BUCKETS }, (_, i) => {
    const t = i / (BUCKETS - 1)
    const hi = stops.findIndex(([s]) => s >= t)
    const [s0, c0] = stops[Math.max(0, hi - 1)]
    const [s1, c1] = stops[hi]
    const k = s1 === s0 ? 0 : (t - s0) / (s1 - s0)
    return [c0[0] + (c1[0] - c0[0]) * k, c0[1] + (c1[1] - c0[1]) * k, c0[2] + (c1[2] - c0[2]) * k]
  })
}

const LIGHT_RGB = buildPaletteRGB([
  [0, [12, 26, 48]],
  [0.2, [29, 92, 229]],
  [0.48, [2, 132, 199]],
  [0.76, [14, 165, 233]],
  [1, [229, 62, 48]],
])

const DARK_RGB = buildPaletteRGB([
  [0, [234, 244, 255]],
  [0.22, [125, 211, 252]],
  [0.52, [34, 211, 238]],
  [0.78, [46, 168, 255]],
  [1, [255, 107, 87]],
])

// Per particle: x, y, vx, vy, homeX, homeY, heat
const STRIDE = 7
const SPRING = 0.05
const DAMPING = 0.85
const PUSH = 5.5

type Ripple = { x: number; y: number; r: number; maxR: number; alpha: number }

/**
 * Draws `lines` as water droplets in Outfit display typography. Smoothly cross-fades
 * colors and catches a gentle coastal breeze gust during light <-> dark transitions.
 */
export function ParticleName({ lines }: { lines: string[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let p = new Float32Array(0)
    let order = new Int32Array(0)
    const counts = new Int32Array(BUCKETS)
    const starts = new Int32Array(BUCKETS)
    const ripples: Ripple[] = []
    let count = 0
    let dot = 3
    let width = 0
    let height = 0
    let radius = 90
    let playedIntro = reduced
    let raf = 0
    let running = false
    let disposed = false
    const pointer = { x: 0, y: 0, inside: false }

    // Smooth darkMix interpolation (0 = light, 1 = dark)
    let darkMix = document.documentElement.classList.contains('dark') ? 1 : 0
    let darkTarget = darkMix

    const step = () => {
      let active = false
      const diff = darkTarget - darkMix
      let gust = 0
      if (Math.abs(diff) > 0.004) {
        darkMix += reduced ? diff : diff * 0.065
        if (Math.abs(darkTarget - darkMix) <= 0.004) darkMix = darkTarget
        else {
          active = true
          // Gentle horizontal coastal breeze sweep across the droplets
          gust = reduced ? 0 : Math.sign(diff) * Math.sin(darkMix * Math.PI) * 0.42
        }
      }

      const r2 = radius * radius
      for (let i = 0; i < count; i++) {
        const k = i * STRIDE
        let x = p[k]
        let y = p[k + 1]
        let vx = p[k + 2]
        let vy = p[k + 3]
        if (gust !== 0) {
          vx += gust * (0.7 + ((i * 19) % 10) * 0.06)
        }
        if (pointer.inside) {
          const dx = x - pointer.x
          const dy = y - pointer.y
          const d2 = dx * dx + dy * dy
          if (d2 < r2 && d2 > 0.01) {
            const d = Math.sqrt(d2)
            const f = (1 - d / radius) ** 2 * PUSH
            vx += (dx / d) * f
            vy += (dy / d) * f
          }
        }
        vx = (vx + (p[k + 4] - x) * SPRING) * DAMPING
        vy = (vy + (p[k + 5] - y) * SPRING) * DAMPING
        x += vx
        y += vy
        const speed = Math.abs(vx) + Math.abs(vy)
        const heat = Math.max(p[k + 6] * 0.965, Math.min(1, speed / 8))
        p[k] = x
        p[k + 1] = y
        p[k + 2] = vx
        p[k + 3] = vy
        p[k + 6] = heat
        if (speed > 0.03 || heat > 0.02) active = true
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]
        rp.r += (rp.maxR - rp.r) * 0.08 + 1.8
        rp.alpha *= 0.93
        if (rp.alpha < 0.025 || rp.r >= rp.maxR) ripples.splice(i, 1)
        else active = true
      }

      return active
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      for (const rp of ripples) {
        ctx.save()
        const r = Math.round(29 + (34 - 29) * darkMix)
        const g = Math.round(92 + (211 - 92) * darkMix)
        const b = Math.round(229 + (238 - 229) * darkMix)
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(rp.alpha * 0.6).toFixed(3)})`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2)
        ctx.stroke()
        if (rp.r > 24) {
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(rp.alpha * 0.32).toFixed(3)})`
          ctx.lineWidth = 1.25
          ctx.beginPath()
          ctx.arc(rp.x, rp.y, rp.r * 0.66, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.restore()
      }

      counts.fill(0)
      for (let i = 0; i < count; i++) counts[Math.min(BUCKETS - 1, (p[i * STRIDE + 6] * (BUCKETS - 1) + 0.5) | 0)]++
      let acc = 0
      for (let b = 0; b < BUCKETS; b++) {
        starts[b] = acc
        acc += counts[b]
      }
      const cursor = starts.slice()
      for (let i = 0; i < count; i++) order[cursor[Math.min(BUCKETS - 1, (p[i * STRIDE + 6] * (BUCKETS - 1) + 0.5) | 0)]++] = i
      for (let b = 0; b < BUCKETS; b++) {
        if (!counts[b]) continue
        const lc = LIGHT_RGB[b]
        const dc = DARK_RGB[b]
        const r = Math.round(lc[0] + (dc[0] - lc[0]) * darkMix)
        const g = Math.round(lc[1] + (dc[1] - lc[1]) * darkMix)
        const bl = Math.round(lc[2] + (dc[2] - lc[2]) * darkMix)
        ctx.fillStyle = `rgb(${r},${g},${bl})`
        ctx.beginPath()
        for (let j = starts[b], end = starts[b] + counts[b]; j < end; j++) {
          const k = order[j] * STRIDE
          ctx.rect(p[k], p[k + 1], dot, dot)
        }
        ctx.fill()
      }
    }

    const loop = () => {
      const active = step()
      draw()
      if (active) raf = requestAnimationFrame(loop)
      else running = false
    }
    const wake = () => {
      if (running || disposed) return
      running = true
      raf = requestAnimationFrame(loop)
    }

    const layout = async () => {
      await document.fonts.load(`800 120px ${FONT}`).catch(() => undefined)
      if (disposed) return
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const off = document.createElement('canvas')
      off.width = width
      off.height = height
      const o = off.getContext('2d', { willReadFrequently: true })
      if (!o) return
      const capHeight = 0.72
      const leading = 0.9
      let fontSize = height / (leading * (lines.length - 1) + capHeight)
      o.font = `800 ${fontSize}px ${FONT}`
      const widest = Math.max(...lines.map((l) => o.measureText(l).width))
      fontSize *= Math.min(1, (width * 0.99) / widest)
      o.font = `800 ${fontSize}px ${FONT}`
      o.fillStyle = '#000'
      const block = fontSize * (leading * (lines.length - 1) + capHeight)
      let baseline = (height - block) / 2 + fontSize * capHeight
      for (const line of lines) {
        o.fillText(line, 0, baseline)
        baseline += fontSize * leading
      }

      const gap = fontSize > 170 ? 6 : fontSize > 110 ? 5 : fontSize > 64 ? 4 : 3
      dot = Math.max(2, gap - 1.4)
      radius = Math.max(70, fontSize * 0.7)
      const data = o.getImageData(0, 0, width, height).data
      const homes: number[] = []
      for (let y = 0; y < height; y += gap) {
        for (let x = 0; x < width; x += gap) {
          if (data[(y * width + x) * 4 + 3] > 140) homes.push(x, y)
        }
      }

      count = homes.length / 2
      p = new Float32Array(count * STRIDE)
      order = new Int32Array(count)
      for (let i = 0; i < count; i++) {
        const k = i * STRIDE
        const hx = homes[i * 2]
        const hy = homes[i * 2 + 1]
        p[k + 4] = hx
        p[k + 5] = hy
        if (playedIntro) {
          p[k] = hx
          p[k + 1] = hy
        } else {
          const angle = Math.random() * Math.PI * 2
          const dist = (0.25 + Math.random() * 0.75) * Math.max(width, height) * 0.7
          p[k] = hx + Math.cos(angle) * dist
          p[k + 1] = hy + Math.sin(angle) * dist * 0.5
          p[k + 6] = 1
        }
      }
      playedIntro = true
      draw()
      wake()
    }

    const toLocal = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
      return pointer.x > -radius && pointer.x < r.width + radius && pointer.y > -radius && pointer.y < r.height + radius
    }
    const onMove = (e: PointerEvent) => {
      const inside = toLocal(e)
      if (inside || pointer.inside) {
        pointer.inside = inside && (e.pointerType === 'mouse' || e.buttons > 0)
        wake()
      }
    }
    const onDown = (e: PointerEvent) => {
      if (!toLocal(e)) return
      pointer.inside = true
      if (!reduced) {
        ripples.push({ x: pointer.x, y: pointer.y, r: 8, maxR: radius * 2.3, alpha: 0.9 })
      }
      const reach = radius * 2.4
      for (let i = 0; i < count; i++) {
        const k = i * STRIDE
        const dx = p[k] - pointer.x
        const dy = p[k + 1] - pointer.y
        const d = Math.hypot(dx, dy)
        if (d < reach && d > 0.01) {
          const f = (1 - d / reach) * 26
          p[k + 2] += (dx / d) * f
          p[k + 3] += (dy / d) * f
          p[k + 6] = 1
        }
      }
      wake()
    }
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        pointer.inside = false
        wake()
      }
    }
    const onLeaveWindow = () => {
      pointer.inside = false
      wake()
    }
    const onThemeChange = () => {
      darkTarget = document.documentElement.classList.contains('dark') ? 1 : 0
      wake()
    }

    let resizeTimer = 0
    let lastWidth = 0
    const resizeObserver = new ResizeObserver(([entry]) => {
      const w = Math.floor(entry.contentRect.width)
      if (w === lastWidth) return
      lastWidth = w
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(layout, count ? 150 : 0)
    })
    resizeObserver.observe(canvas)

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    window.addEventListener('pointercancel', onUp, { passive: true })
    window.addEventListener('theme-change', onThemeChange)
    document.documentElement.addEventListener('mouseleave', onLeaveWindow)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      window.clearTimeout(resizeTimer)
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('theme-change', onThemeChange)
      document.documentElement.removeEventListener('mouseleave', onLeaveWindow)
    }
  }, [lines])

  return <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full touch-pan-y" />
}
