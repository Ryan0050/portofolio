import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { projects, type Project } from '../data/profile'
import { trapTabKey } from '../lib/focus'
import { lockScroll, prefersReducedMotion } from '../lib/scroll'
import { Magnetic } from './effects'
import { ExternalLink, PAGE, Section, SectionTitle, buttonGhost, buttonPrimary } from './ui'

export function Projects() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [hovered, setHovered] = useState<number | null>(null)
  const close = useCallback(() => setOpen(null), [])
  const [canHover] = useState(() => window.matchMedia('(hover: hover) and (pointer: fine)').matches)
  const [reduced] = useState(prefersReducedMotion)

  // Parallax bathymetric contour lines scrubbed to scroll
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const contourY = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : -45, reduced ? 0 : 55])

  // Cursor-following floating preview coordinates (desktop only)
  const rawX = useMotionValue(-400)
  const rawY = useMotionValue(-400)
  const rawTilt = useMotionValue(0)
  const previewX = useSpring(rawX, { stiffness: 240, damping: 26, mass: 0.55 })
  const previewY = useSpring(rawY, { stiffness: 240, damping: 26, mass: 0.55 })
  const previewTilt = useSpring(rawTilt, { stiffness: 180, damping: 20 })
  const prevClientX = useRef<number | null>(null)

  // Other sections (the toolbox) can open a project by its slug.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const i = projects.findIndex((p) => p.slug === (e as CustomEvent<string>).detail)
      if (i >= 0) setOpen(i)
    }
    window.addEventListener('open-project', onOpen)
    return () => window.removeEventListener('open-project', onOpen)
  }, [])

  return (
    <Section id="projects" className="reef-caustics overflow-hidden">
      <div
        ref={sectionRef}
        className="relative"
        onPointerMove={(e) => {
          if (!canHover || e.pointerType !== 'mouse') return
          rawX.set(e.clientX + 28)
          rawY.set(e.clientY - 110)
          if (!reduced && prevClientX.current !== null) {
            const vx = Math.max(-10, Math.min(10, (e.clientX - prevClientX.current) * 0.28))
            rawTilt.set(vx)
          }
          prevClientX.current = e.clientX
        }}
      >
        {/* Scroll-parallax bathymetric reef contour lines */}
        <motion.div
          aria-hidden="true"
          style={{ y: contourY }}
          className="pointer-events-none absolute -top-10 -left-20 z-0 h-96 w-[34rem] text-cobalt/[0.08]"
        >
          <ReefContoursSVG />
        </motion.div>

        <SectionTitle id="projects" title="Projects" />

        <ul
          className="relative z-10 border-t border-line/90"
          onPointerLeave={() => {
            setHovered(null)
            rawTilt.set(0)
            prevClientX.current = null
          }}
        >
          {projects.map((project, i) => (
            <ProjectRow
              key={project.slug}
              index={i}
              project={project}
              dimmed={hovered !== null && hovered !== i}
              showImage={!canHover}
              onHover={() => setHovered(i)}
              onOpen={() => setOpen(i)}
            />
          ))}
        </ul>

        {/* Buoyant cursor-following preview card on desktop */}
        {canHover && (
          <AnimatePresence>
            {hovered !== null && open === null && (
              <motion.div
                aria-hidden="true"
                className="sea-glass pointer-events-none fixed top-0 left-0 z-40 hidden w-80 overflow-hidden rounded-2xl p-2 lg:block"
                style={{ x: previewX, y: previewY, rotate: previewTilt }}
                initial={{ opacity: 0, scale: 0.86 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <ProjectImage project={projects[hovered]} className="aspect-video w-full rounded-xl border border-line/70" />
                <div className="mt-2 flex items-center justify-between px-1.5 pb-0.5 font-mono text-[0.6875rem] text-faint">
                  <span>{projects[hovered].name}</span>
                  <span className="text-cobalt">Click to inspect</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        <ProjectSheet index={open} onClose={close} onNavigate={setOpen} />
      </div>
    </Section>
  )
}

function ProjectRow({
  index,
  project,
  dimmed,
  showImage,
  onHover,
  onOpen,
}: {
  index: number
  project: Project
  dimmed: boolean
  showImage: boolean
  onHover: () => void
  onOpen: () => void
}) {
  return (
    <motion.li
      className="border-b border-line/90"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ delay: index * 0.04, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      <button
        type="button"
        data-cursor="view"
        onClick={onOpen}
        onMouseEnter={onHover}
        onFocus={onHover}
        aria-haspopup="dialog"
        className="group grid w-full cursor-pointer gap-3 rounded-2xl px-3 py-8 text-left transition-[opacity,background-color] duration-300 hover:bg-surface/60 sm:px-4 sm:py-10 md:grid-cols-12 md:items-center"
        style={{ opacity: dimmed ? 0.38 : 1 }}
      >
        <span className="flex items-baseline gap-4 md:col-span-7 md:gap-6">
          <span className="font-mono text-sm font-medium text-faint tabular-nums">{String(index + 1).padStart(2, '0')}</span>
          <span className="text-[clamp(2.75rem,7.5vw,6.5rem)] leading-[0.95] font-extrabold tracking-[-0.04em] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-4">
            <span className="group-hover:heat-text group-focus-visible:heat-text">{project.name}</span>
          </span>
        </span>
        <span className="flex flex-col gap-1 pl-10 md:col-span-5 md:items-end md:pl-0 md:text-right">
          <span className="text-lg font-semibold text-text">{project.category}</span>
          <span className="text-muted">{project.stack.slice(0, 3).join(', ')}</span>
        </span>
      </button>
      {showImage && (
        <button type="button" onClick={onOpen} className="mb-8 block w-full cursor-pointer" tabIndex={-1} aria-hidden="true">
          <ProjectImage project={project} className="aspect-video w-full rounded-2xl border border-line shadow-sm" />
        </button>
      )}
    </motion.li>
  )
}

function ProjectImage({ project, className = '' }: { project: Project; className?: string }) {
  if (project.phone) {
    return (
      <span className={`flex justify-center overflow-hidden bg-raised ${className}`}>
        <img
          src={project.image}
          alt={project.imageAlt}
          loading="lazy"
          draggable={false}
          className="mt-[6%] h-auto w-[38%] self-start rounded-t-[1.2rem] border-x-4 border-t-4 border-text shadow-xl"
        />
      </span>
    )
  }
  return (
    <span className={`block overflow-hidden bg-raised ${className}`}>
      <img
        src={project.image}
        alt={project.imageAlt}
        loading="lazy"
        draggable={false}
        className="h-full w-full object-cover object-top"
      />
    </span>
  )
}

/** Full case-study panel that slides up over the page. */
function ProjectSheet({
  index,
  onClose,
  onNavigate,
}: {
  index: number | null
  onClose: () => void
  onNavigate: (i: number) => void
}) {
  const project = index === null ? null : projects[index]
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const isOpen = project !== null

  useEffect(() => {
    if (!isOpen) return
    opener.current = document.activeElement as HTMLElement | null
    lockScroll(true)
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else trapTabKey(e, dialogRef.current)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      lockScroll(false)
      opener.current?.focus()
    }
  }, [isOpen, onClose])

  const next = index === null ? 0 : (index + 1) % projects.length

  return (
    <AnimatePresence>
      {project && (
        <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
          <motion.div
            className="absolute inset-0 bg-text/35 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-title"
            data-lenis-prevent
            className="absolute inset-x-0 top-[5vh] bottom-0 overflow-y-auto overscroll-contain rounded-t-[2rem] border-t border-line bg-surface shadow-[0_-24px_70px_-20px_rgb(12_26_48/0.25)] sm:top-[7vh]"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 240, damping: 32 }}
          >
            <div className={`${PAGE} pt-6 pb-16`}>
              <div className="sticky top-0 z-10 -mx-2 flex items-center justify-between bg-surface/92 px-2 py-3 backdrop-blur">
                <p className="font-medium text-muted">{project.category}</p>
                <button ref={closeRef} type="button" onClick={onClose} className={`${buttonGhost} py-2!`}>
                  Close
                  <kbd className="font-mono text-xs text-faint">Esc</kbd>
                </button>
              </div>

              <AnimatePresence mode="wait">
                <motion.article
                  key={project.slug}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h3
                    id="sheet-title"
                    className="heat-text mt-6 text-[clamp(3.5rem,11vw,9rem)] leading-[0.9] font-extrabold tracking-[-0.045em]"
                  >
                    {project.name}
                  </h3>

                  <div className="mt-10 grid gap-12 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                      <p className="text-[clamp(1.25rem,2vw,1.625rem)] leading-[1.35] font-medium text-text">{project.summary}</p>

                      <h4 className="mt-10 text-sm font-semibold text-faint">What it does</h4>
                      <ul className="mt-3 space-y-3">
                        {project.highlights.map((h) => (
                          <li key={h} className="flex gap-3 text-muted">
                            <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-cobalt" />
                            {h}
                          </li>
                        ))}
                        {project.upcoming?.map((h) => (
                          <li key={h} className="flex gap-3 text-muted">
                            <span
                              aria-hidden="true"
                              className="mt-[0.6em] size-1.5 shrink-0 rounded-full border-1.5 border-coral"
                            />
                            <span>
                              <span className="mr-2 inline-block rounded-full border border-coral/35 bg-coral/10 px-2.5 py-px align-[0.1em] font-mono text-[0.7rem] font-semibold text-coral">
                                Coming soon
                              </span>
                              {h}
                            </span>
                          </li>
                        ))}
                      </ul>

                      <h4 className="mt-10 text-sm font-semibold text-faint">Built with</h4>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {project.stack.map((s) => (
                          <li key={s} className="rounded-full border border-line bg-void px-3.5 py-1.5 text-sm font-medium text-text">
                            {s}
                          </li>
                        ))}
                      </ul>

                      {project.links.length > 0 && (
                        <div className="mt-10 flex flex-wrap gap-3">
                          {project.links.map((link, i) => (
                            <Magnetic key={link.href}>
                              <ExternalLink href={link.href} className={i === 0 ? buttonPrimary : buttonGhost}>
                                {link.label}
                              </ExternalLink>
                            </Magnetic>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-7">
                      <ProjectImage
                        project={project}
                        className="aspect-video w-full rounded-2xl border border-line shadow-[0_18px_45px_-20px_rgb(12_26_48/0.18)]"
                      />
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>

              <button
                type="button"
                onClick={() => onNavigate(next)}
                className="group mt-20 flex w-full cursor-pointer items-end justify-between gap-6 border-t border-line pt-8 text-left"
              >
                <span>
                  <span className="block text-sm font-medium text-faint">Next project</span>
                  <span className="mt-1 block text-[clamp(2rem,5vw,3.75rem)] leading-none font-extrabold tracking-[-0.03em] transition-transform duration-500 group-hover:translate-x-3 group-hover:text-cobalt">
                    {projects[next].name}
                  </span>
                </span>
                <span className="text-muted group-hover:text-text">{projects[next].category}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function ReefContoursSVG() {
  return (
    <svg viewBox="0 0 420 320" fill="none" className="size-full">
      <path
        d="M20 180 C90 90, 210 60, 340 120 C410 152, 405 240, 310 270 C190 308, 45 260, 20 180 Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M62 178 C118 112, 208 92, 304 136 C356 160, 352 224, 282 246 C194 274, 82 238, 62 178 Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M108 176 C148 134, 208 122, 266 150 C298 166, 294 206, 250 220 C196 238, 122 214, 108 176 Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  )
}
