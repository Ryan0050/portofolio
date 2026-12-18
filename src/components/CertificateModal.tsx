import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { CertificateSet } from '../data/profile'
import { trapTabKey } from '../lib/focus'
import { lockScroll } from '../lib/scroll'
import { ExternalLink, buttonGhost } from './ui'

export function CertificateModal({
  certificate,
  onClose,
}: {
  certificate: CertificateSet | null
  onClose: () => void
}) {
  return (
    <AnimatePresence>
      {certificate && <CertificateDialog key={certificate.title} certificate={certificate} onClose={onClose} />}
    </AnimatePresence>
  )
}

function CertificateDialog({
  certificate,
  onClose,
}: {
  certificate: CertificateSet
  onClose: () => void
}) {
  const [pageIndex, setPageIndex] = useState(0)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const total = certificate.pages.length
  const page = certificate.pages[pageIndex] ?? certificate.pages[0]

  useEffect(() => {
    opener.current = document.activeElement as HTMLElement | null
    lockScroll(true)
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' && total > 1) setPageIndex((i) => (i + 1) % total)
      else if (e.key === 'ArrowLeft' && total > 1) setPageIndex((i) => (i - 1 + total) % total)
      else trapTabKey(e, dialogRef.current)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      lockScroll(false)
      opener.current?.focus()
    }
  }, [onClose, total])

  return (
    <motion.div
      className="fixed inset-0 z-[75] flex items-center justify-center p-4 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="absolute inset-0 bg-text/40 backdrop-blur-md" onClick={onClose} />

      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cert-dialog-title"
        data-lenis-prevent
        className="relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-[0_30px_90px_-20px_rgb(12_26_48/0.35)]"
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-7">
          <div>
            <p className="font-mono text-xs font-medium text-faint">
              {certificate.issuer} · {certificate.issued}
            </p>
            <h3 id="cert-dialog-title" className="mt-0.5 text-lg font-bold tracking-[-0.015em] text-text sm:text-xl">
              {certificate.title}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {total > 1 && (
              <div role="tablist" aria-label="Certificate pages" className="flex rounded-full border border-line bg-void p-1">
                {certificate.pages.map((p, i) => {
                  const active = i === pageIndex
                  return (
                    <button
                      key={p.label}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPageIndex(i)}
                      className={`min-h-9 cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                        active ? 'bg-cobalt text-white' : 'text-muted hover:text-text'
                      }`}
                    >
                      {p.label}
                    </button>
                  )
                })}
              </div>
            )}

            <button ref={closeRef} type="button" onClick={onClose} className={`${buttonGhost} px-4! py-2! text-sm!`}>
              Close
              <kbd className="font-mono text-xs text-faint">Esc</kbd>
            </button>
          </div>
        </div>

        <div className="overflow-y-auto bg-reef p-3 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={page.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="mx-auto overflow-hidden rounded-xl border border-line bg-white shadow-[0_14px_36px_-14px_rgb(12_26_48/0.20)]"
            >
              <img src={page.image} alt={page.alt} className="block h-auto max-h-[68vh] w-full object-contain" />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-5 py-3 text-sm sm:px-7">
          <p className="font-mono text-xs text-faint">
            {total > 1 ? `Document ${pageIndex + 1} of ${total} — use ← / → to switch` : 'Verified credential'}
          </p>
          <ExternalLink href={page.image} className="link text-sm font-semibold text-cobalt">
            Open full size
          </ExternalLink>
        </div>
      </motion.div>
    </motion.div>
  )
}
