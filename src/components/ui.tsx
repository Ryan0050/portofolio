import { motion } from 'motion/react'
import type { ReactNode } from 'react'

/** Page width and side padding shared by every band. */
export const PAGE = 'mx-auto w-full max-w-[80rem] px-5 sm:px-8'

export const buttonPrimary =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-cobalt px-6 py-3 text-[0.9375rem] font-semibold text-white shadow-[0_8px_20px_-6px_rgb(29_92_229/0.45)] transition-all duration-200 hover:bg-coral hover:shadow-[0_10px_24px_-6px_rgb(229_62_48/0.4)] disabled:pointer-events-none disabled:opacity-50'

export const buttonGhost =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-line bg-surface/85 px-6 py-3 text-[0.9375rem] font-semibold text-text backdrop-blur transition-colors duration-200 hover:border-cobalt hover:bg-surface hover:text-cobalt disabled:pointer-events-none disabled:opacity-50'

/** Section title whose words rise out of a mask the first time it scrolls into view. */
export function SectionTitle({ id, title, intro }: { id: string; title: string; intro?: ReactNode }) {
  const words = title.split(' ')
  return (
    <div className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-12 lg:items-end">
      <h2 id={`${id}-title`} className="text-[clamp(2.75rem,7vw,6rem)] leading-[1.04] font-extrabold tracking-[-0.035em] lg:col-span-7">
        {words.map((word, i) => (
          <span key={i} className="-mx-[0.14em] -mb-[0.18em] inline-block overflow-hidden px-[0.14em] pb-[0.18em] align-bottom">
            <motion.span
              className="inline-block"
              initial={{ y: '105%' }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.9, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
            >
              {word}
              {i < words.length - 1 && '\u00A0'}
            </motion.span>
          </span>
        ))}
      </h2>
      {intro && <div className="max-w-[46ch] text-muted lg:col-span-5 lg:justify-self-end">{intro}</div>}
    </div>
  )
}

export function Section({ id, children, className = '' }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`relative py-24 sm:py-32 ${className}`}>
      <div className={PAGE}>{children}</div>
    </section>
  )
}

/** Link that opens in a new tab, announced as such to screen readers. */
export function ExternalLink({ href, children, className = 'link' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}
