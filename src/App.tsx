import { motion, useScroll, useSpring } from 'motion/react'
import { useEffect, useState } from 'react'
import { About } from './components/About'
import { CommandMenu } from './components/CommandMenu'
import { Contact, Footer } from './components/Contact'
import { Cursor } from './components/Cursor'
import { Experience } from './components/Experience'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { OceanBackdrop } from './components/OceanBackdrop'
import { Projects } from './components/Projects'
import { Toaster } from './components/Toaster'
import { Toolbox } from './components/Toolbox'
import { startSmoothScroll } from './lib/scroll'

export default function App() {
  const [commandsOpen, setCommandsOpen] = useState(false)

  useEffect(() => startSmoothScroll(), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandsOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[110] focus:rounded-full focus:bg-cobalt focus:px-5 focus:py-2.5 focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <OceanBackdrop />
      <SailScrollProgress />
      <Header onOpenCommands={() => setCommandsOpen(true)} />
      <main id="main" className="relative z-10">
        <Hero />
        <About />
        <Projects />
        <Experience />
        <Toolbox />
        <Contact />
      </main>
      <Footer />
      <CommandMenu open={commandsOpen} onClose={() => setCommandsOpen(false)} />
      <Toaster />
      <Cursor />
      <div aria-hidden="true" className="grain" />
    </>
  )
}

/** Top ocean-tide scroll progress line. */
function SailScrollProgress() {
  const { scrollYProgress } = useScroll()
  const smooth = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[3px] bg-line/40">
      <motion.div
        className="h-full origin-left bg-[linear-gradient(90deg,var(--color-cobalt),var(--color-lagoon),var(--color-coral))]"
        style={{ scaleX: smooth }}
      />
    </div>
  )
}
