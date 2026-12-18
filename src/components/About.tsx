import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef, useState } from 'react'
import { profile } from '../data/profile'
import { prefersReducedMotion } from '../lib/scroll'
import { Section, SectionTitle } from './ui'

export function About() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLElement>(null)
  const [reduced] = useState(prefersReducedMotion)

  // Scroll-scrubbed parallax for portrait & background nautical compass rose
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const portraitY = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 34, reduced ? 0 : -34])
  const compassRotate = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 110])
  const compassY = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : -36, reduced ? 0 : 48])

  // Interactive 3D buoyant tilt on mouse hover over portrait
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const rotateX = useSpring(rx, { stiffness: 220, damping: 20 })
  const rotateY = useSpring(ry, { stiffness: 220, damping: 20 })

  return (
    <Section id="about" className="overflow-hidden">
      <div ref={sectionRef} className="relative">
        {/* Scroll-rotating nautical compass rose watermark in background */}
        <motion.div
          aria-hidden="true"
          style={{ rotate: compassRotate, y: compassY }}
          className="pointer-events-none absolute -top-12 -right-16 z-0 size-80 text-cobalt/[0.07] sm:size-[26rem]"
        >
          <CompassRoseSVG />
        </motion.div>

        <SectionTitle id="about" title="About me" />

        <div className="relative z-10 grid gap-14 lg:grid-cols-12 lg:items-start">
          <motion.div style={{ y: portraitY }} className="lg:col-span-5 [perspective:900px]">
            <motion.figure
              ref={cardRef}
              style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
              onPointerMove={(e) => {
                if (reduced || e.pointerType !== 'mouse' || !cardRef.current) return
                const r = cardRef.current.getBoundingClientRect()
                const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
                const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
                rx.set(-ny * 6)
                ry.set(nx * 6)
              }}
              onPointerLeave={() => {
                rx.set(0)
                ry.set(0)
              }}
              className="sea-glass relative rounded-[2rem] p-3 transition-shadow duration-300 hover:shadow-[0_26px_60px_-22px_rgb(29_92_229/0.24)]"
            >
              <img
                src={profile.portrait}
                alt="Portrait of Lawryan Andrew Darisang"
                width={600}
                height={600}
                loading="lazy"
                className="aspect-[4/5] w-full rounded-[1.45rem] bg-reef object-cover"
              />
              <figcaption className="mt-3 flex items-center justify-between px-2 pb-1 font-mono text-xs text-faint">
                <span>Lawryan Andrew Darisang</span>
                <span>6°13&apos;S · Alam Sutera</span>
              </figcaption>
            </motion.figure>
          </motion.div>

          <div className="lg:col-span-7 lg:pl-6">
            {profile.about.map((paragraph, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -12% 0px' }}
                transition={{ delay: i * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className={
                  i === 0
                    ? 'text-[clamp(1.375rem,2.4vw,1.875rem)] leading-[1.35] font-medium tracking-[-0.01em]'
                    : 'mt-6 max-w-[60ch] text-lg text-muted'
                }
              >
                {paragraph}
              </motion.p>
            ))}

            <dl className="sea-glass mt-12 grid rounded-2xl p-2 sm:grid-cols-2">
              {profile.facts.map((fact, i) => (
                <motion.div
                  key={fact.label}
                  className="border-line/80 p-5 transition-transform duration-300 hover:-translate-y-0.5 sm:odd:border-r sm:[&:nth-child(-n+2)]:border-b max-sm:[&:not(:last-child)]:border-b"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.12 + i * 0.08, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                >
                  <dt className="font-mono text-xs font-medium text-faint">{fact.label}</dt>
                  <dd className="mt-1.5 text-lg font-bold text-text">{fact.value}</dd>
                </motion.div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </Section>
  )
}

function CompassRoseSVG() {
  return (
    <svg viewBox="0 0 200 200" fill="none" className="size-full">
      <circle cx="100" cy="100" r="92" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 6" />
      <circle cx="100" cy="100" r="68" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="100" cy="100" r="16" stroke="currentColor" strokeWidth="1.2" />
      <polygon points="100,8 111,89 100,78 89,89" fill="currentColor" />
      <polygon points="100,192 111,111 100,122 89,111" fill="currentColor" />
      <polygon points="8,100 89,89 78,100 89,111" fill="currentColor" />
      <polygon points="192,100 111,89 122,100 111,111" fill="currentColor" />
      <line x1="35" y1="35" x2="165" y2="165" stroke="currentColor" strokeWidth="1" />
      <line x1="165" y1="35" x2="35" y2="165" stroke="currentColor" strokeWidth="1" />
    </svg>
  )
}
