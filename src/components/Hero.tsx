import { motion, useScroll, useTransform } from 'motion/react'
import { useRef, useState } from 'react'
import { profile } from '../data/profile'
import { prefersReducedMotion } from '../lib/scroll'
import { Magnetic } from './effects'
import { ParticleName } from './ParticleName'
import { PAGE, buttonGhost, buttonPrimary } from './ui'

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.9, ease: [0.16, 1, 0.3, 1] as const },
})

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const [reduced] = useState(prefersReducedMotion)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  // 3 distinct scroll-parallax depth planes (disabled under reduced motion)
  const skyY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 120])
  const lighthouseY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 65])
  const nameY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 32])

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden pt-28 pb-20"
    >
      {/* Far parallax plane: sunlit coastal clouds in day, subtle night mist in dark sea */}
      <motion.div
        aria-hidden="true"
        style={{ y: skyY }}
        className="pointer-events-none absolute inset-x-0 top-10 z-0 flex justify-between px-6 opacity-75 sm:px-16"
      >
        <svg width="240" height="84" viewBox="0 0 240 84" fill="none" className="wave-swell text-white opacity-70 [.dark_&]:opacity-10">
          <path
            d="M28 66 H196 C210 66 220 56 220 44 C220 33 211 24 200 23 C195 10 182 2 166 2 C151 2 138 10 132 22 C126 17 118 14 109 14 C92 14 78 27 76 43 C69 41 61 42 55 47 C48 42 38 43 32 49 C22 50 15 57 15 65 C15 65.5 21 66 28 66 Z"
            fill="currentColor"
          />
        </svg>
      </motion.div>

      {/* Mid-far parallax plane: distant coastal headland & lighthouse beacon */}
      <motion.div
        aria-hidden="true"
        style={{ y: lighthouseY }}
        className="pointer-events-none absolute right-[4%] bottom-8 z-0 hidden opacity-80 lg:block"
      >
        <LighthouseSilhouette />
      </motion.div>

      <div className={`${PAGE} relative z-10`}>
        <motion.div {...rise(0.45)} className="flex flex-wrap items-end justify-between gap-4 text-muted">
          <p className="font-medium">
            {profile.role}
            <br />
            <span className="text-faint">{profile.school}</span>
          </p>
        </motion.div>

        <h1 id="hero-title" className="sr-only">
          {profile.name}
        </h1>
        <motion.div style={{ y: nameY }} className="mt-6 h-[clamp(8.5rem,29vw,25rem)] sm:mt-8">
          <ParticleName lines={profile.particleName} />
        </motion.div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
          <motion.p
            {...rise(0.75)}
            className="max-w-[22ch] text-[clamp(1.625rem,3.2vw,2.5rem)] leading-[1.12] font-semibold tracking-[-0.02em] lg:col-span-7"
          >
            {profile.headline.split(' ').map((word, i) => (
              <span key={i} className={word.includes('-') ? 'whitespace-nowrap' : undefined}>
                {i > 0 && ' '}
                {word}
              </span>
            ))}
          </motion.p>
          <motion.div {...rise(0.9)} className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <Magnetic>
              <a href="#projects" className={buttonPrimary}>
                See my work
              </a>
            </Magnetic>
            <Magnetic>
              <a href={profile.cv} download className={buttonGhost}>
                Download CV
              </a>
            </Magnetic>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/** Distant coastal lighthouse + headland silhouette on the horizon. */
function LighthouseSilhouette() {
  return (
    <svg width="210" height="128" viewBox="0 0 210 128" fill="none">
      {/* Sweeping light beam */}
      <polygon points="148,26 12,4 12,46" fill="url(#beamGrad)" />
      {/* Lighthouse tower */}
      <path d="M143 28 H153 L156 88 H140 Z" fill="var(--color-surface)" stroke="var(--color-line)" strokeWidth="1.2" />
      <path d="M142 44 H154 L154.6 56 H141.4 Z" fill="var(--color-coral)" fillOpacity="0.85" />
      <path d="M141 68 H155 L155.6 80 H140.4 Z" fill="var(--color-coral)" fillOpacity="0.85" />
      {/* Lantern room */}
      <rect x="144" y="20" width="8" height="8" rx="1.5" fill="var(--color-cobalt)" />
      <path d="M142 20 L148 14 L154 20 Z" fill="var(--color-text)" />
      <circle cx="148" cy="24" r="2.3" fill="#ffffff" />
      {/* Coastal headland */}
      <path d="M74 114 Q118 84 162 88 Q188 90 208 114 Z" fill="var(--color-line)" fillOpacity="0.6" />
      <defs>
        <linearGradient id="beamGrad" x1="148" y1="26" x2="12" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--color-lagoon)" stopOpacity="0.34" />
          <stop offset="100%" stopColor="var(--color-lagoon)" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  )
}
