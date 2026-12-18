import { useEffect, useRef } from 'react'

type ClickRipple = { x: number; y: number; r: number; maxR: number; alpha: number }
type Mote = { x: number; y: number; z: number; size: number; speed: number; phase: number }
type Star = { x: number; y: number; r: number; phase: number }
type WindStreak = { x: number; y: number; len: number; speed: number; alpha: number }

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

type RGB = [number, number, number]
type RGBA = [number, number, number, number]

function mixRGB(a: RGB, b: RGB, t: number): RGB {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
}

function rgbStr(c: RGB, alpha = 1) {
  return `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${alpha.toFixed(3)})`
}

function mixRGBA(a: RGBA, b: RGBA, t: number): string {
  return `rgba(${Math.round(lerp(a[0], b[0], t))}, ${Math.round(lerp(a[1], b[1], t))}, ${Math.round(lerp(a[2], b[2], t))}, ${lerp(a[3], b[3], t).toFixed(3)})`
}

/**
 * Full-viewport interactive coastal backdrop (fixed behind the whole page).
 * Switching light <-> dark triggers a smooth 1.4s coastal time-lapse:
 * - Fast wind gusts accelerate the rolling waves, sailboat, seabirds, and breeze streaks
 * - The Sun arcs down into a coral-amber twilight sunset as the Moon rises over the dark sea
 *   (and reverses into a warm coastal sunrise when switching back to light mode)
 */
export function OceanBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let raf = 0
    let disposed = false
    let lastNow = performance.now()

    // Continuous time-lapse theme interpolation: 0 = daylight, 1 = midnight dark sea
    const initialDark = document.documentElement.classList.contains('dark') ? 1 : 0
    const cycle = {
      night: initialDark,
      from: initialDark,
      to: initialDark,
      elapsed: 1,
      duration: 1.4,
    }

    // Continuous accumulated phases so wind acceleration never causes wave/boat jumps
    let waveTime = 0
    let boatDist = 0
    let birdTime = 0

    const pointer = { nx: 0, ny: 0, tx: 0, ty: 0, px: -999, py: -999 }
    const scroll = { y: window.scrollY, targetY: window.scrollY, surge: 0 }

    const ripples: ClickRipple[] = []
    let motes: Mote[] = []
    let stars: Star[] = []
    let windStreaks: WindStreak[] = []

    const initScene = () => {
      const count = Math.min(54, Math.max(26, Math.floor((width * height) / 30000)))
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        z: 0.35 + Math.random() * 0.9,
        size: 1.6 + Math.random() * 2.8,
        speed: 0.18 + Math.random() * 0.38,
        phase: Math.random() * Math.PI * 2,
      }))
      stars = Array.from({ length: 54 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.52,
        r: 0.65 + Math.random() * 1.45,
        phase: Math.random() * Math.PI * 2,
      }))
      windStreaks = Array.from({ length: 14 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.72,
        len: 70 + Math.random() * 150,
        speed: 420 + Math.random() * 480,
        alpha: 0.25 + Math.random() * 0.45,
      }))
    }

    const resize = () => {
      width = Math.max(1, window.innerWidth)
      height = Math.max(1, window.innerHeight)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initScene()
    }

    const waveHeight = (
      x: number,
      t: number,
      baseY: number,
      amp: number,
      freq: number,
      speed: number,
      surge: number,
    ) => {
      const a = amp * (1 + surge * 0.45)
      return (
        baseY +
        Math.sin(x * freq + t * speed) * a +
        Math.sin(x * freq * 2.15 - t * speed * 0.72 + 1.3) * (a * 0.42) +
        Math.cos(x * freq * 0.55 + t * speed * 0.45) * (a * 0.28)
      )
    }

    const drawRibbonWave = (
      t: number,
      baseY: number,
      amp: number,
      freq: number,
      speed: number,
      parallaxX: number,
      parallaxY: number,
      fillTop: string,
      fillBottom: string,
      crestStroke: string,
      glowAlpha: number,
    ) => {
      const step = width > 900 ? 18 : 14
      const yCenter = baseY + parallaxY
      const grad = ctx.createLinearGradient(0, yCenter - amp * 2, 0, height)
      grad.addColorStop(0, fillTop)
      grad.addColorStop(1, fillBottom)

      ctx.beginPath()
      for (let x = -step; x <= width + step; x += step) {
        const y = waveHeight(x + parallaxX, t, yCenter, amp, freq, speed, scroll.surge)
        if (x === -step) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.lineTo(width + step, height + 20)
      ctx.lineTo(-step, height + 20)
      ctx.closePath()
      ctx.fillStyle = grad
      ctx.fill()

      ctx.save()
      ctx.beginPath()
      for (let x = -step; x <= width + step; x += step) {
        const y = waveHeight(x + parallaxX, t, yCenter, amp, freq, speed, scroll.surge)
        if (x === -step) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      if (glowAlpha > 0.04) {
        ctx.shadowColor = `rgba(34, 211, 238, ${glowAlpha.toFixed(3)})`
        ctx.shadowBlur = 12 * glowAlpha
      }
      ctx.strokeStyle = crestStroke
      ctx.lineWidth = lerp(1.5, 2.0, glowAlpha)
      ctx.stroke()
      ctx.restore()
    }

    /** Draw Sun arcing down into sunset (night 0->0.6) and Moon rising into night (night 0.4->1). */
    const drawCelestials = (night: number, t: number, depthRatio: number) => {
      const horizonY = height * 0.62
      const skyOffset = -scroll.y * 0.08 + pointer.ny * 8

      // --- SUN (visible when night < 0.68) ---
      const sunProgress = clamp01(night / 0.62) // 0 = high day sun, 1 = below horizon
      const sunVis = clamp01(1 - (night - 0.35) / 0.32)
      if (sunVis > 0.01) {
        const sunX = lerp(width * 0.82, width * 0.18, sunProgress) + pointer.nx * 14
        const sunArcY = lerp(height * 0.16, horizonY + 34, sunProgress * sunProgress) + skyOffset

        // Warm sunset blush as sun nears horizon
        const sunsetWarmth = clamp01(sunProgress * 1.4)
        const coreColor = mixRGB([255, 252, 235], [255, 138, 76], sunsetWarmth)
        const glowColor = mixRGB([255, 240, 195], [251, 113, 133], sunsetWarmth)

        const halo = ctx.createRadialGradient(sunX, sunArcY, 8, sunX, sunArcY, 170)
        halo.addColorStop(0, rgbStr(coreColor, 0.55 * sunVis))
        halo.addColorStop(0.35, rgbStr(glowColor, 0.25 * sunVis))
        halo.addColorStop(1, rgbStr(glowColor, 0))
        ctx.fillStyle = halo
        ctx.beginPath()
        ctx.arc(sunX, sunArcY, 170, 0, Math.PI * 2)
        ctx.fill()

        ctx.save()
        ctx.fillStyle = rgbStr(coreColor, 0.92 * sunVis)
        ctx.shadowColor = rgbStr(glowColor, 0.65 * sunVis)
        ctx.shadowBlur = 24
        ctx.beginPath()
        ctx.arc(sunX, sunArcY, 21, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // --- MOON & WATER REFLECTION (rises when night > 0.32) ---
      const moonRise = clamp01((night - 0.32) / 0.68) // 0 = below horizon, 1 = high night moon
      if (moonRise > 0.01) {
        const easedRise = 1 - (1 - moonRise) * (1 - moonRise)
        const moonX = lerp(width * 0.94, width * 0.82, easedRise) + pointer.nx * 14
        const moonY = lerp(horizonY + 30, height * 0.16, easedRise) + skyOffset
        const moonVis = clamp01(moonRise * 1.35)

        const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 175)
        halo.addColorStop(0, `rgba(224, 242, 254, ${(0.34 * moonVis).toFixed(3)})`)
        halo.addColorStop(0.35, `rgba(56, 189, 248, ${(0.14 * moonVis).toFixed(3)})`)
        halo.addColorStop(1, 'rgba(4, 12, 24, 0)')
        ctx.fillStyle = halo
        ctx.beginPath()
        ctx.arc(moonX, moonY, 175, 0, Math.PI * 2)
        ctx.fill()

        if (moonY > -60) {
          ctx.save()
          ctx.fillStyle = `rgba(234, 246, 255, ${moonVis.toFixed(3)})`
          ctx.shadowColor = `rgba(186, 230, 253, ${(0.75 * moonVis).toFixed(3)})`
          ctx.shadowBlur = 22
          ctx.beginPath()
          ctx.arc(moonX, moonY, 22, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }

        // Shimmering moonbeam glints dancing down the dark water
        const reflVis = clamp01((night - 0.48) / 0.52)
        if (reflVis > 0.01) {
          const startY = height * (0.54 - depthRatio * 0.12)
          for (let i = 0; i < 16; i++) {
            const p = i / 15
            const gy = startY + p * (height - startY)
            const shimmer = Math.sin(t * 2.2 + i * 1.15) * (10 + p * 22)
            const gw = (18 + p * 54) * (0.75 + 0.25 * Math.cos(t * 1.8 + i))
            const alpha = (0.28 - p * 0.14) * (0.7 + 0.3 * Math.sin(t * 2.5 + i * 0.9)) * reflVis
            ctx.fillStyle = `rgba(186, 230, 253, ${Math.max(0.01, alpha).toFixed(3)})`
            ctx.beginPath()
            ctx.ellipse(moonX + shimmer, gy, gw, 1.8 + p * 1.6, 0, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }
    }

    const drawSailboat = (x: number, y: number, angle: number, scale: number, night: number, windBoost: number) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle + windBoost * 0.09)
      ctx.scale(scale, scale)

      // Reflection on water
      ctx.fillStyle = mixRGBA([29, 92, 229, 0.14], [34, 211, 238, 0.28], night)
      ctx.beginPath()
      ctx.ellipse(0, 6, 24, 4, 0, 0, Math.PI * 2)
      ctx.fill()

      // Mainsail (billows slightly further during wind gust)
      ctx.fillStyle = mixRGBA([29, 92, 229, 0.86], [186, 230, 253, 0.85], night)
      ctx.beginPath()
      ctx.moveTo(-1, -28)
      ctx.quadraticCurveTo(-13 - windBoost * 5, -12, -16 - windBoost * 2, -2)
      ctx.lineTo(-1, -2)
      ctx.closePath()
      ctx.fill()

      // Jib / spinnaker
      ctx.fillStyle = mixRGBA([229, 62, 48, 0.88], [255, 107, 87, 0.95], night)
      ctx.beginPath()
      ctx.moveTo(1.5, -23)
      ctx.quadraticCurveTo(13 + windBoost * 4, -11, 15 + windBoost * 2, -2)
      ctx.lineTo(1.5, -2)
      ctx.closePath()
      ctx.fill()

      // Mast
      ctx.strokeStyle = mixRGBA([12, 26, 48, 0.75], [224, 242, 254, 0.9], night)
      ctx.lineWidth = 1.3
      ctx.beginPath()
      ctx.moveTo(0, -30)
      ctx.lineTo(0, 0)
      ctx.stroke()

      // Masthead lantern fades on as dusk falls
      if (night > 0.35) {
        const lAlpha = clamp01((night - 0.35) / 0.5)
        ctx.save()
        ctx.fillStyle = `rgba(253, 224, 71, ${lAlpha.toFixed(3)})`
        ctx.shadowColor = `rgba(253, 224, 71, ${(0.95 * lAlpha).toFixed(3)})`
        ctx.shadowBlur = 12 * lAlpha
        ctx.beginPath()
        ctx.arc(0, -30, 2.3, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // Hull
      ctx.fillStyle = mixRGBA([12, 26, 48, 0.88], [2, 7, 18, 0.96], night)
      ctx.strokeStyle = `rgba(125, 211, 252, ${(0.5 * night).toFixed(3)})`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(-19, -0.5)
      ctx.lineTo(19, -0.5)
      ctx.lineTo(14, 5)
      ctx.lineTo(-14, 5)
      ctx.closePath()
      ctx.fill()
      if (night > 0.2) ctx.stroke()

      ctx.restore()
    }

    const drawSeabird = (x: number, y: number, wingPhase: number, size: number, night: number) => {
      const flap = Math.sin(wingPhase) * size * 0.42
      ctx.save()
      ctx.strokeStyle = mixRGBA([29, 92, 229, 0.28], [186, 230, 253, 0.36], night)
      ctx.lineWidth = 1.4
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(x - size, y - flap)
      ctx.quadraticCurveTo(x - size * 0.45, y - size * 0.35, x, y)
      ctx.quadraticCurveTo(x + size * 0.45, y - size * 0.35, x + size, y - flap)
      ctx.stroke()
      ctx.restore()
    }

    const render = (now: number) => {
      const dt = reduced ? 0 : Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000))
      lastNow = now

      // Advance time-lapse transition between day (0) and dark sea (1)
      let windBoost = 0
      if (cycle.elapsed < 1) {
        if (reduced) {
          cycle.elapsed = 1
          cycle.night = cycle.to
        } else {
          cycle.elapsed = clamp01(cycle.elapsed + dt / cycle.duration)
          const eased = easeInOutCubic(cycle.elapsed)
          cycle.night = lerp(cycle.from, cycle.to, eased)
          // Smooth bell-curve wind gust peaking mid-transition
          windBoost = Math.sin(cycle.elapsed * Math.PI)
        }
      }

      const night = cycle.night
      const twilight = Math.sin(night * Math.PI) // 0 at full day/night, 1 at golden sunset/sunrise!

      // Fast-forward wave, sailboat, and bird motion smoothly during the wind gust
      waveTime += dt * (1 + windBoost * 4.2)
      boatDist += dt * (28 + windBoost * 125)
      birdTime += dt * (1 + windBoost * 3.2)

      pointer.nx += (pointer.tx - pointer.nx) * 0.06
      pointer.ny += (pointer.ty - pointer.ny) * 0.06

      const prevScroll = scroll.y
      scroll.y += (scroll.targetY - scroll.y) * 0.1
      const dy = Math.abs(scroll.targetY - prevScroll)
      scroll.surge = Math.min(1.6, scroll.surge * 0.92 + dy * 0.0035 + windBoost * 0.06)

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - height)
      const depthRatio = clamp01(scroll.y / maxScroll)

      ctx.clearRect(0, 0, width, height)

      // 1. Sky-to-sea gradient: smoothly blends Day -> Coral/Amber Twilight -> Midnight Dark Sea
      const dayTop: RGB = [244 - depthRatio * 8, 247 - depthRatio * 10, 255]
      const dayMid: RGB = [234 - depthRatio * 10, 244 - depthRatio * 6, 254]
      const dayBot: RGB = [220 - depthRatio * 12, 236 - depthRatio * 8, 252]

      const nightTop: RGB = [2, 7, 18]
      const nightMid: RGB = [5, 17, 34]
      const nightBot: RGB = [4, 18, 36]

      // Sunset/sunrise warm horizon tint at twilight peak
      const topC = mixRGB(mixRGB(dayTop, nightTop, night), [38, 52, 96], twilight * 0.45)
      const midC = mixRGB(mixRGB(dayMid, nightMid, night), [235, 134, 118], twilight * 0.42)
      const botC = mixRGB(mixRGB(dayBot, nightBot, night), [251, 176, 118], twilight * 0.28)

      const skyGrad = ctx.createLinearGradient(0, 0, 0, height)
      skyGrad.addColorStop(0, rgbStr(topC))
      skyGrad.addColorStop(0.5, rgbStr(midC))
      skyGrad.addColorStop(1, rgbStr(botC))
      ctx.fillStyle = skyGrad
      ctx.fillRect(0, 0, width, height)

      // 2. Twinkling night stars (fade in smoothly as night > 0.35)
      const starVis = clamp01((night - 0.35) / 0.5) * Math.max(0, 1 - depthRatio * 1.25)
      if (starVis > 0.01) {
        for (const s of stars) {
          const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(waveTime * 1.8 + s.phase))
          ctx.fillStyle = `rgba(224, 242, 254, ${(twinkle * starVis * 0.85).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(s.x + pointer.nx * 8, s.y - scroll.y * 0.08 + pointer.ny * 4, s.r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // 3. Daytime sunlit caustic shafts (fade out smoothly as dusk arrives)
      const dayShaftVis = clamp01(1 - night * 1.5)
      if (dayShaftVis > 0.01) {
        ctx.save()
        for (let i = 0; i < 4; i++) {
          const sway = Math.sin(waveTime * 0.45 + i * 1.4) * 38 + pointer.nx * (18 + i * 6)
          const rayX = width * (0.2 + i * 0.22) + sway
          const rayW = 90 + i * 28
          const rayGrad = ctx.createLinearGradient(rayX, 0, rayX - 180, height * 0.85)
          rayGrad.addColorStop(0, `rgba(255, 255, 255, ${((0.42 - depthRatio * 0.12) * dayShaftVis).toFixed(3)})`)
          rayGrad.addColorStop(0.5, `rgba(56, 189, 248, ${(0.06 * dayShaftVis).toFixed(3)})`)
          rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)')

          ctx.fillStyle = rayGrad
          ctx.beginPath()
          ctx.moveTo(rayX, 0)
          ctx.lineTo(rayX + rayW, 0)
          ctx.lineTo(rayX + rayW * 1.7 - 210, height * 0.9)
          ctx.lineTo(rayX - 210, height * 0.9)
          ctx.closePath()
          ctx.fill()
        }
        ctx.restore()
      }

      // 4. Sun & Moon arcing across the sky + moonbeam reflection
      drawCelestials(night, waveTime, depthRatio)

      // 5. Fast wind streaks sweeping across the sky during day <-> night transition
      if (windBoost > 0.02) {
        const dir = cycle.to > cycle.from ? 1 : -1
        ctx.save()
        ctx.lineCap = 'round'
        for (const ws of windStreaks) {
          ws.x = ((ws.x + dir * ws.speed * dt * (0.4 + windBoost)) % (width + 260) + (width + 260)) % (width + 260) - 130
          const a = ws.alpha * windBoost * 0.65
          const grad = ctx.createLinearGradient(ws.x, ws.y, ws.x + ws.len * dir, ws.y)
          const c = mixRGB([255, 255, 255], [186, 230, 253], night)
          grad.addColorStop(0, rgbStr(c, 0))
          grad.addColorStop(0.5, rgbStr(c, a))
          grad.addColorStop(1, rgbStr(c, 0))
          ctx.strokeStyle = grad
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.moveTo(ws.x, ws.y)
          ctx.lineTo(ws.x + ws.len * dir, ws.y - 6)
          ctx.stroke()
        }
        ctx.restore()
      }

      // 6. Distant gliding seabirds (accelerate with the wind gust)
      const birdSkyOffset = -scroll.y * 0.18 + pointer.ny * -10
      if (birdSkyOffset > -140) {
        const bx1 = ((width * 0.72 + birdTime * 18) % (width + 120)) - 60 + pointer.nx * 14
        const bx2 = ((width * 0.76 + birdTime * 16.5) % (width + 120)) - 60 + pointer.nx * 14
        const bx3 = ((width * 0.24 + birdTime * 13) % (width + 120)) - 60 + pointer.nx * 10
        drawSeabird(bx1, height * 0.16 + birdSkyOffset + Math.sin(birdTime * 1.1) * 4, birdTime * 4.2, 9, night)
        drawSeabird(bx2, height * 0.19 + birdSkyOffset + Math.cos(birdTime * 1.0) * 3, birdTime * 3.9 + 1.1, 6.5, night)
        drawSeabird(bx3, height * 0.23 + birdSkyOffset + Math.sin(birdTime * 0.9 + 2) * 4, birdTime * 3.5 + 2.2, 7.5, night)
      }

      const tideLift = depthRatio * -height * 0.14

      // 7. Far horizon swell
      drawRibbonWave(
        waveTime,
        height * 0.56 + tideLift,
        14,
        0.0042,
        0.65,
        pointer.nx * 16,
        pointer.ny * 8 - ((scroll.y * 0.03) % 40),
        mixRGBA([56, 189, 248, 0.10], [11, 37, 68, 0.72], night),
        mixRGBA([29, 92, 229, 0.05], [5, 16, 32, 0.85], night),
        mixRGBA([255, 255, 255, 0.55], [125, 211, 252, 0.34], night),
        0,
      )

      // 8. Mid-distant reef swell + independent sailing sloop riding the wave slope
      const boatWaveBase = height * 0.68 + tideLift
      const boatParallaxX = pointer.nx * 28
      const boatParallaxY = pointer.ny * 14

      drawRibbonWave(
        waveTime,
        boatWaveBase,
        19,
        0.0052,
        0.92,
        boatParallaxX,
        boatParallaxY,
        mixRGBA([2, 132, 199, 0.11], [10, 44, 78, 0.78], night),
        mixRGBA([29, 92, 229, 0.07], [4, 15, 30, 0.90], night),
        mixRGBA([255, 255, 255, 0.65], [56, 189, 248, 0.45], night),
        night * 0.45,
      )

      const boatCycleWidth = width + 180
      const boatX = ((width * 0.18 + boatDist) % boatCycleWidth) - 90
      const boatY = waveHeight(boatX + boatParallaxX, waveTime, boatWaveBase + boatParallaxY, 19, 0.0052, 0.92, scroll.surge)
      const boatYAhead = waveHeight(
        boatX + 6 + boatParallaxX,
        waveTime,
        boatWaveBase + boatParallaxY,
        19,
        0.0052,
        0.92,
        scroll.surge,
      )
      const waveSlopeAngle = Math.atan2(boatYAhead - boatY, 6) * 0.75
      drawSailboat(boatX, boatY - 2, waveSlopeAngle, width < 640 ? 0.78 : 0.95, night, windBoost)

      // 9. Mid-near deep sea swell
      drawRibbonWave(
        waveTime + 1.8,
        height * 0.8 + tideLift * 0.85,
        23,
        0.0061,
        1.18,
        pointer.nx * 42,
        pointer.ny * 20,
        mixRGBA([29, 92, 229, 0.11], [8, 34, 64, 0.82], night),
        mixRGBA([2, 132, 199, 0.09], [3, 11, 24, 0.94], night),
        mixRGBA([255, 255, 255, 0.70], [34, 211, 238, 0.52], night),
        night * 0.55,
      )

      // 10. Foreground surf swell
      drawRibbonWave(
        waveTime + 3.4,
        height * 0.91 + tideLift * 0.5,
        27,
        0.0072,
        1.45,
        pointer.nx * 58,
        pointer.ny * 26,
        mixRGBA([14, 165, 233, 0.12], [6, 26, 52, 0.88], night),
        mixRGBA([29, 92, 229, 0.14], [2, 8, 18, 0.96], night),
        mixRGBA([255, 255, 255, 0.82], [165, 243, 252, 0.58], night),
        night * 0.7,
      )

      // 11. Drifting seafoam (day) <-> glowing bioluminescent plankton (dark sea)
      for (const m of motes) {
        if (!reduced) {
          m.y -= m.speed * m.z
          m.x += (Math.sin(waveTime * 0.8 + m.phase) * 0.28 + windBoost * 4.5) * m.z
          if (m.y < -20) {
            m.y = height + 20
            m.x = Math.random() * width
          }
          if (m.x > width + 20) m.x = -20
        }
        const drawX = m.x + pointer.nx * 30 * m.z
        const drawY = (((m.y - scroll.y * 0.12 * m.z) % (height + 40)) + (height + 40)) % (height + 40) - 20

        let pushX = 0
        let pushY = 0
        let glowBoost = 0
        const dx = drawX - pointer.px
        const dy = drawY - pointer.py
        const d2 = dx * dx + dy * dy
        if (d2 < 18000 && d2 > 1) {
          const d = Math.sqrt(d2)
          const f = (1 - d / 134) * 16
          pushX = (dx / d) * f
          pushY = (dy / d) * f
          glowBoost = 1 - d / 134
        }

        ctx.beginPath()
        ctx.arc(drawX + pushX, drawY + pushY, m.size * m.z * (1 + glowBoost * 0.45), 0, Math.PI * 2)
        const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(waveTime * 2.2 + m.phase))
        const dayMote: RGBA = m.z > 0.85 ? [29, 92, 229, 0.18] : [255, 255, 255, 0.72]
        const nightMote: RGBA =
          m.z > 0.8
            ? [34, 211, 238, Math.min(0.95, 0.45 * pulse + glowBoost * 0.55)]
            : [125, 211, 252, Math.min(0.85, 0.32 * pulse + glowBoost * 0.45)]
        ctx.fillStyle = mixRGBA(dayMote, nightMote, night)
        ctx.fill()
      }

      // 12. Interactive click water ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]
        rp.r += (rp.maxR - rp.r) * 0.065 + 1.5
        rp.alpha *= 0.94
        if (rp.alpha < 0.02 || rp.r >= rp.maxR) {
          ripples.splice(i, 1)
          continue
        }
        ctx.save()
        ctx.strokeStyle = mixRGBA([29, 92, 229, rp.alpha * 0.36], [34, 211, 238, rp.alpha * 0.72], night)
        ctx.lineWidth = lerp(1.8, 2.1, night)
        ctx.beginPath()
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2)
        ctx.stroke()

        ctx.strokeStyle = mixRGBA([255, 255, 255, rp.alpha * 0.65], [186, 230, 253, rp.alpha * 0.48], night)
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.arc(rp.x, rp.y, rp.r * 0.68, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
      }

      if (!reduced && !disposed && !document.hidden) {
        raf = requestAnimationFrame(render)
      }
    }

    const startLoop = () => {
      cancelAnimationFrame(raf)
      lastNow = performance.now()
      raf = requestAnimationFrame(render)
    }

    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / Math.max(1, width) - 0.5) * 2
      pointer.ty = (e.clientY / Math.max(1, height) - 0.5) * 2
      pointer.px = e.clientX
      pointer.py = e.clientY
    }

    const onPointerDown = (e: PointerEvent) => {
      if (reduced) return
      ripples.push({ x: e.clientX, y: e.clientY, r: 6, maxR: 145, alpha: 0.9 })
    }

    const onScroll = () => {
      scroll.targetY = window.scrollY
    }

    const onVisibility = () => {
      if (!document.hidden && !reduced) startLoop()
    }

    const onThemeChange = () => {
      const target = document.documentElement.classList.contains('dark') ? 1 : 0
      cycle.from = cycle.night
      cycle.to = target
      cycle.elapsed = reduced ? 1 : 0
      if (reduced) {
        cycle.night = target
        requestAnimationFrame(render)
      }
    }

    resize()
    startLoop()

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('theme-change', onThemeChange)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('theme-change', onThemeChange)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 block h-full w-full" />
}
