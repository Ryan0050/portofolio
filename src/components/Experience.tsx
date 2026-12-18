import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import { useCallback, useRef, useState } from 'react'
import { journey, profile, publications, type CertificateSet } from '../data/profile'
import { prefersReducedMotion } from '../lib/scroll'
import { CertificateModal } from './CertificateModal'
import { ExternalLink, Section, SectionTitle } from './ui'

export function Experience() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const [activeCert, setActiveCert] = useState<CertificateSet | null>(null)
  const closeCert = useCallback(() => setActiveCert(null), [])
  const [reduced] = useState(prefersReducedMotion)

  // Sounding line fills from shore to harbor + live buoy rides the tip as you scroll.
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 65%', 'end 55%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })
  const buoyTop = useTransform(fill, [0, 1], ['0.5rem', 'calc(100% - 1.25rem)'])

  // Background ship's helm rotates gently with section scroll
  const { scrollYProgress: sectionProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const wheelRotate = useTransform(sectionProgress, [0, 1], [-25, reduced ? -25 : 135])
  const wheelY = useTransform(sectionProgress, [0, 1], [reduced ? 0 : -30, reduced ? 0 : 50])

  return (
    <Section id="experience" className="overflow-hidden">
      <div ref={sectionRef} className="relative">
        <motion.div
          aria-hidden="true"
          style={{ rotate: wheelRotate, y: wheelY }}
          className="pointer-events-none absolute top-8 -right-20 z-0 size-80 text-cobalt/[0.065] sm:size-96"
        >
          <ShipWheelSVG />
        </motion.div>

        <SectionTitle id="experience" title="Experience" intro="Where I've worked, taught and studied." />

        <div className="relative z-10">
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[7px] w-px bg-line" />
          <motion.span
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[6px] w-[3px] origin-top rounded-full bg-[linear-gradient(to_bottom,var(--color-cobalt),var(--color-lagoon),var(--color-coral))]"
            style={{ scaleY: fill }}
          />
          {/* Live sounding buoy gliding down the timeline with scroll */}
          <motion.span
            aria-hidden="true"
            style={{ top: buoyTop }}
            className="pointer-events-none absolute left-[1px] z-20 size-[13px] rounded-full bg-coral shadow-[0_0_0_4px_rgb(229_62_48/0.22)]"
          />

          <ol ref={listRef} className="space-y-5">
            {journey.map((item) => (
              <motion.li
                key={item.title + item.org}
                className="sea-glass group relative grid gap-3 rounded-2xl py-6 pr-5 pl-10 transition-transform duration-300 hover:-translate-y-0.5 sm:pl-12 md:grid-cols-12 md:gap-8"
                initial="off"
                whileInView="on"
                viewport={{ once: true, margin: '0px 0px -22% 0px' }}
                variants={{
                  off: { opacity: 0, y: 20 },
                  on: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
                }}
              >
                <motion.span
                  aria-hidden="true"
                  className="absolute top-[2.05rem] left-0 size-[15px] rounded-full border-2 border-cobalt bg-void"
                  variants={{
                    off: { scale: 0.78, opacity: 0.45 },
                    on: { scale: 1, opacity: 1 },
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                />
                <div className="md:col-span-4">
                  <p className="font-mono text-sm font-medium text-muted">{item.period}</p>
                  <p className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded-full border border-line bg-surface/80 px-2.5 py-1 text-muted">{item.kind}</span>
                    {item.current && (
                      <span className="rounded-full border border-coral/30 bg-coral/10 px-2.5 py-1 text-coral">Now</span>
                    )}
                  </p>
                </div>
                <div className="md:col-span-8">
                  <h3 className="text-[clamp(1.5rem,2.6vw,2.125rem)] leading-[1.1] font-bold tracking-[-0.02em] text-text transition-transform duration-500 group-hover:translate-x-1">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-lg font-medium text-muted">{item.org}</p>
                  <p className="mt-3 max-w-[60ch] text-muted">{item.summary}</p>
                  {item.certificates && (
                    <div className="mt-4">
                      <CertificateButton certificate={item.certificates} onOpen={setActiveCert} />
                    </div>
                  )}
                </div>
              </motion.li>
            ))}
          </ol>
        </div>

        <Publications onOpenCert={setActiveCert} />
        <CertificateModal certificate={activeCert} onClose={closeCert} />
      </div>
    </Section>
  )
}

/** Papers sit under experience on purpose: research is a side track next to the projects. */
function Publications({ onOpenCert }: { onOpenCert: (cert: CertificateSet) => void }) {
  return (
    <div id="publications" className="relative z-10 mt-20 grid gap-10 border-t border-line pt-12 md:grid-cols-12 md:gap-8">
      <div className="md:col-span-4">
        <h3 className="text-2xl font-bold tracking-[-0.02em] text-text">Publications</h3>
        <p className="mt-2 max-w-[32ch] text-muted">Side research from my studies, presented at two international conferences.</p>
      </div>
      <ol className="space-y-8 md:col-span-8">
        {publications.map((paper, idx) => (
          <motion.li
            key={paper.title}
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ delay: idx * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="sea-glass rounded-2xl p-6 transition-transform duration-300 hover:-translate-y-0.5 sm:p-7"
          >
            <p className="font-mono text-sm font-medium text-faint">
              {paper.venue} · {paper.presented}
            </p>
            <h4 className="mt-2 max-w-[48ch] text-xl leading-snug font-bold tracking-[-0.01em] text-text">{paper.title}</h4>
            <p className="mt-2 text-sm text-muted">
              {paper.authors.map((author, i) => (
                <span key={author}>
                  {author === profile.name ? <span className="font-semibold text-text">{author}</span> : author}
                  {i < paper.authors.length - 1 && ', '}
                </span>
              ))}
            </p>
            <p className="mt-3 max-w-[65ch] text-muted">{paper.finding}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold">
              {paper.certificates && <CertificateButton certificate={paper.certificates} onOpen={onOpenCert} />}
              {paper.links.map((link) => (
                <ExternalLink key={link.href} href={link.href}>
                  {link.label}
                </ExternalLink>
              ))}
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

function CertificateButton({
  certificate,
  onOpen,
}: {
  certificate: CertificateSet
  onOpen: (cert: CertificateSet) => void
}) {
  const count = certificate.pages.length
  return (
    <button
      type="button"
      data-cursor="cert"
      aria-haspopup="dialog"
      onClick={() => onOpen(certificate)}
      className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-cobalt/35 bg-surface/85 px-4 py-1.5 text-sm font-semibold text-cobalt shadow-xs transition-all duration-200 hover:border-cobalt hover:bg-cobalt hover:text-white"
    >
      <SealIcon />
      <span>{count > 1 ? `View certificates (${count})` : 'View certificate'}</span>
    </button>
  )
}

function SealIcon() {
  return (
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="8.2" r="5.2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7.8 8.3 L9.3 9.8 L12.4 6.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M7.2 12.6 L6 17.5 L10 15.5 L14 17.5 L12.8 12.6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ShipWheelSVG() {
  return (
    <svg viewBox="0 0 200 200" fill="none" className="size-full">
      <circle cx="100" cy="100" r="64" stroke="currentColor" strokeWidth="8" />
      <circle cx="100" cy="100" r="18" stroke="currentColor" strokeWidth="5" />
      {Array.from({ length: 8 }, (_, i) => {
        const rad = (i * Math.PI) / 4
        const x1 = 100 + Math.cos(rad) * 18
        const y1 = 100 + Math.sin(rad) * 18
        const x2 = 100 + Math.cos(rad) * 90
        const y2 = 100 + Math.sin(rad) * 90
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      })}
    </svg>
  )
}
