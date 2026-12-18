import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { profile, sections } from '../data/profile'
import { copyEmail } from '../lib/actions'
import { trapTabKey } from '../lib/focus'
import { lockScroll, scrollToId } from '../lib/scroll'
import { toggleTheme } from '../lib/theme'

type Command = { id: string; label: string; group: 'Go to' | 'Do'; run: () => void }

function download(href: string) {
  const a = document.createElement('a')
  a.href = href
  a.download = ''
  a.click()
}

const COMMANDS: Command[] = [
  ...sections.map((s) => ({ id: s.id, label: s.label, group: 'Go to' as const, run: () => scrollToId(s.id) })),
  { id: 'top', label: 'Back to top', group: 'Go to', run: () => scrollToId('top') },
  { id: 'publications', label: 'Publications', group: 'Go to', run: () => scrollToId('publications') },
  { id: 'theme', label: 'Toggle light / dark mode', group: 'Do', run: () => void toggleTheme() },
  { id: 'copy', label: 'Copy my email address', group: 'Do', run: () => void copyEmail(profile.email) },
  { id: 'cv', label: 'Download my CV', group: 'Do', run: () => download(profile.cv) },
  { id: 'github', label: 'Open GitHub', group: 'Do', run: () => window.open(profile.github, '_blank', 'noopener') },
  { id: 'linkedin', label: 'Open LinkedIn', group: 'Do', run: () => window.open(profile.linkedin, '_blank', 'noopener') },
]

/** Keyboard-first menu for jumping around the page (Ctrl K / ⌘K). */
export function CommandMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <AnimatePresence>{open && <Palette onClose={onClose} />}</AnimatePresence>
}

/** Mounted only while open, so every opening starts with an empty search. */
function Palette({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const dialogRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? COMMANDS.filter((c) => c.label.toLowerCase().includes(q)) : COMMANDS
  }, [query])

  useEffect(() => {
    const returnFocus = document.activeElement as HTMLElement | null
    lockScroll(true)
    inputRef.current?.focus()
    const onWindowKey = (e: globalThis.KeyboardEvent) => trapTabKey(e, dialogRef.current)
    window.addEventListener('keydown', onWindowKey)
    return () => {
      window.removeEventListener('keydown', onWindowKey)
      lockScroll(false)
      returnFocus?.focus?.()
    }
  }, [])

  const runAt = (i: number) => {
    const command = results[i]
    if (!command) return
    onClose()
    window.setTimeout(command.run, 60)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setIndex((i) => (i + 1) % Math.max(1, results.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIndex((i) => (i - 1 + results.length) % Math.max(1, results.length))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      runAt(index)
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-text/30 px-4 pt-[14vh] backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Quick menu"
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_30px_80px_-20px_rgb(12_26_48/0.30)]"
        initial={{ opacity: 0, y: -12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
        onKeyDown={onKeyDown}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIndex(0)
          }}
          placeholder="Jump to a section or run an action"
          aria-label="Search commands"
          aria-controls="command-results"
          aria-activedescendant={results[index] ? `command-${results[index].id}` : undefined}
          className="w-full border-b border-line bg-transparent px-5 py-4 text-base text-text outline-none placeholder:text-faint"
        />
        <ul id="command-results" role="listbox" className="max-h-[50vh] overflow-y-auto p-2" data-lenis-prevent>
          {results.length === 0 && <li className="px-3 py-6 text-center text-muted">Nothing matches “{query}”.</li>}
          {results.map((command, i) => {
            const firstOfGroup = i === 0 || results[i - 1].group !== command.group
            return (
              <li key={command.id} role="presentation">
                {firstOfGroup && <p className="px-3 pt-3 pb-1 text-xs font-semibold text-faint">{command.group}</p>}
                <div
                  id={`command-${command.id}`}
                  role="option"
                  aria-selected={i === index}
                  onMouseMove={() => setIndex(i)}
                  onClick={() => runAt(i)}
                  className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-[0.9375rem] ${
                    i === index ? 'bg-raised font-semibold text-cobalt' : 'text-muted'
                  }`}
                >
                  {command.label}
                  {i === index && <kbd className="font-mono text-xs text-faint">Enter</kbd>}
                </div>
              </li>
            )
          })}
        </ul>
      </motion.div>
    </motion.div>
  )
}
