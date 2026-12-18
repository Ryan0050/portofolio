import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

/** Shows messages sent with `toast()` for a couple of seconds. */
export function Toaster() {
  const [message, setMessage] = useState<{ id: number; text: string } | null>(null)

  useEffect(() => {
    let timer = 0
    const onToast = (e: Event) => {
      const text = (e as CustomEvent<string>).detail
      setMessage({ id: Date.now(), text })
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setMessage(null), 2600)
    }
    window.addEventListener('toast', onToast)
    return () => {
      window.removeEventListener('toast', onToast)
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-5">
      <AnimatePresence>
        {message && (
          <motion.p
            key={message.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="rounded-full border border-line bg-surface px-5 py-2.5 text-[0.9375rem] font-semibold text-text shadow-[0_14px_38px_-12px_rgb(12_26_48/0.22)]"
          >
            {message.text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
