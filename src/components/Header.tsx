import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useEffect, useState } from 'react'
import { profile, sections } from '../data/profile'
import { isMac } from '../lib/actions'
import { lockScroll } from '../lib/scroll'
import { useTheme } from '../lib/theme'
import { useScramble } from '../lib/useScramble'
import { ScrambleText } from './effects'
import { PAGE } from './ui'

const WATCHED = ['top', ...sections.map((s) => s.id)]

/** Id of the section crossing the middle of the viewport. */
function useActiveSection() {
  const [active, setActive] = useState('top')
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    for (const id of WATCHED) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])
  return active
}

export function Header({ onOpenCommands }: { onOpenCommands: () => void }) {
  const active = useActiveSection()
  const [theme, toggleTheme] = useTheme()
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  // Slide away while scrolling down, come back on any scroll up.
  useMotionValueEvent(scrollY, 'change', (y) => {
    const previous = scrollY.getPrevious() ?? 0
    setHidden(y > previous && y > 240)
  })

  useEffect(() => {
    lockScroll(menuOpen)
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        animate={{ y: hidden && !menuOpen ? '-110%' : '0%' }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className={`${PAGE} flex h-20 items-center justify-between gap-4`}>
          <a
            href="#top"
            className="group flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-text"
            onClick={() => setMenuOpen(false)}
          >
            <SailMark />
            <span>Lawryan</span>
            <span className="hidden rounded-full border border-line bg-surface/75 px-2.5 py-0.5 font-mono text-[0.6875rem] font-medium text-faint backdrop-blur xl:inline-block">
              6°13&apos;S · JKT
            </span>
          </a>

          <nav aria-label="Sections" className="hidden lg:block">
            <ul className="flex rounded-full border border-line bg-surface/85 p-1 shadow-[0_6px_24px_-12px_rgb(12_26_48/0.14)] backdrop-blur-md">
              {sections.map((s) => (
                <NavItem key={s.id} id={s.id} label={s.label} active={active === s.id} />
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to daylight mode' : 'Switch to moonlit dark mode'}
              className="grid size-10 cursor-pointer place-items-center rounded-full border border-line bg-surface/85 text-muted shadow-[0_6px_20px_-12px_rgb(12_26_48/0.12)] backdrop-blur-md transition-colors hover:border-cobalt hover:text-cobalt"
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
            <button
              type="button"
              onClick={onOpenCommands}
              className="hidden min-h-10 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface/85 px-4 py-2 text-sm font-medium text-muted shadow-[0_6px_20px_-12px_rgb(12_26_48/0.12)] backdrop-blur-md transition-colors hover:border-cobalt hover:text-cobalt sm:inline-flex"
            >
              Quick menu
              <kbd className="rounded-md border border-line bg-void px-1.5 py-0.5 font-mono text-xs text-faint">
                {isMac() ? '⌘K' : 'Ctrl K'}
              </kbd>
            </button>
            <button
              type="button"
              className="min-h-11 cursor-pointer rounded-full border border-line bg-surface/90 px-4 py-2 text-sm font-semibold text-text backdrop-blur-md lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-menu"
            aria-label="Sections"
            className="fixed inset-0 z-40 flex flex-col justify-between bg-void/95 px-5 pt-28 pb-10 backdrop-blur-md sm:px-8 lg:hidden"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <ul className="space-y-1">
              {sections.map((s, i) => (
                <motion.li
                  key={s.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <a
                    href={`#${s.id}`}
                    onClick={() => setMenuOpen(false)}
                    className={`block py-1 font-display text-[2.75rem] leading-tight font-extrabold tracking-tight ${active === s.id ? 'heat-text' : ''}`}
                  >
                    {s.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <p className="text-muted">
              <a href={`mailto:${profile.email}`} className="link text-text">
                {profile.email}
              </a>
            </p>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}

function NavItem({ id, label, active }: { id: string; label: string; active: boolean }) {
  const [display, run] = useScramble(label)
  return (
    <li className="relative">
      {active && (
        <motion.span
          layoutId="nav-active"
          className="absolute inset-0 rounded-full bg-cobalt"
          transition={{ type: 'spring', stiffness: 420, damping: 36 }}
        />
      )}
      <a
        href={`#${id}`}
        onMouseEnter={run}
        onFocus={run}
        aria-current={active ? 'true' : undefined}
        className={`relative z-10 block px-4 py-2 text-sm font-semibold transition-colors ${active ? 'text-white' : 'text-muted hover:text-text'}`}
      >
        <ScrambleText text={label} display={display} />
      </a>
    </li>
  )
}

/** Minimalist two-sail harbor crest; tilts into the wind on hover. */
function SailMark() {
  return (
    <span
      aria-hidden="true"
      className="grid size-8 place-items-center rounded-lg border border-line bg-surface shadow-[0_2px_8px_rgb(29_92_229/0.10)] transition-transform duration-300 group-hover:-rotate-6"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M12 3 L5.5 15.5 L12 15.5 Z" fill="var(--color-cobalt)" />
        <path d="M13.5 6.5 L19.5 15.5 L13.5 15.5 Z" fill="var(--color-coral)" />
        <path d="M3.5 17.2 L20.5 17.2 L17.8 20.5 L6.2 20.5 Z" fill="var(--color-text)" />
      </svg>
    </span>
  )
}

function MoonIcon() {
  return (
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2 12h2.2M19.8 12H22M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56" />
    </svg>
  )
}
