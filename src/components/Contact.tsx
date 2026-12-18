import { useEffect, useState, type FormEvent } from 'react'
import { profile } from '../data/profile'
import { copyEmail, toast } from '../lib/actions'
import { Magnetic } from './effects'
import { ExternalLink, PAGE, Section, SectionTitle, buttonGhost, buttonPrimary } from './ui'

const FORMSPREE_ID = (import.meta.env.VITE_FORMSPREE_ID as string | undefined) || profile.formspreeId

type FormState = 'idle' | 'sending' | 'sent' | 'error'

const inputBase =
  'mt-1.5 w-full rounded-xl border border-line bg-void/70 px-4 py-3 text-[0.9375rem] text-text outline-none placeholder:text-faint/80 transition-colors focus:border-cobalt focus:bg-surface'

export function Contact() {
  return (
    <Section id="contact" className="reef-caustics">
      <SectionTitle id="contact" title="Contact" intro="Want to get in touch? Send a message here or email me directly." />

      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="sea-glass rounded-[1.75rem] p-7 sm:p-9 lg:col-span-5">
          <p className="font-mono text-xs font-medium text-faint">Direct email</p>
          <button
            type="button"
            onClick={() => copyEmail(profile.email)}
            className="link mt-1.5 cursor-pointer text-left font-display text-[clamp(1.375rem,2.4vw,1.875rem)] font-bold tracking-[-0.02em] break-all text-text"
          >
            {profile.email}
          </button>

          <div className="mt-6 flex flex-wrap gap-3">
            <Magnetic>
              <a href={`mailto:${profile.email}`} className={buttonGhost}>
                Open mail app
              </a>
            </Magnetic>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 text-sm font-semibold">
            <li>
              <ExternalLink href={profile.github}>GitHub</ExternalLink>
            </li>
            <li>
              <ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink>
            </li>
            <li>
              <a href={profile.cv} download className="link">
                Download CV
              </a>
            </li>
          </ul>
        </div>

        <div className="sea-glass rounded-[1.75rem] p-7 sm:p-9 lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </Section>
  )
}

function ContactForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [gotcha, setGotcha] = useState('')
  const [state, setState] = useState<FormState>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (gotcha) return // Honeypot for bots

    const cleanName = name.trim()
    const cleanEmail = email.trim()
    const cleanMessage = message.trim()
    if (!cleanName || !cleanEmail || !cleanMessage) {
      setErrorMsg('Please fill in your name, email, and message.')
      setState('error')
      return
    }

    setErrorMsg('')
    setState('sending')

    try {
      const endpoint = FORMSPREE_ID
        ? `https://formspree.io/f/${FORMSPREE_ID}`
        : `https://formsubmit.co/ajax/${encodeURIComponent(profile.email)}`

      const payload = FORMSPREE_ID
        ? { name: cleanName, email: cleanEmail, message: cleanMessage }
        : {
            name: cleanName,
            email: cleanEmail,
            message: cleanMessage,
            _subject: `Portfolio message from ${cleanName}`,
            _replyto: cleanEmail,
            _template: 'table',
          }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { errors?: { message: string }[]; message?: string } | null
        throw new Error(data?.errors?.[0]?.message || data?.message || 'Could not send message. Please try emailing directly.')
      }
      setState('sent')
      setName('')
      setEmail('')
      setMessage('')
      toast('Message sent')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong. Please try emailing directly.')
      setState('error')
    }
  }

  if (state === 'sent') {
    return (
      <div className="py-6">
        <p className="font-mono text-xs font-medium text-cobalt">Message received</p>
        <h3 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-text">Thanks for reaching out.</h3>
        <p className="mt-2 max-w-[46ch] text-muted">Your message has been sent to my inbox. I&apos;ll reply as soon as I can.</p>
        <button type="button" onClick={() => setState('idle')} className={`${buttonGhost} mt-6`}>
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {/* Honeypot field for Formspree spam filtering */}
      <input
        type="text"
        name="_gotcha"
        value={gotcha}
        onChange={(e) => setGotcha(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-semibold text-text">
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className={inputBase}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-sm font-semibold text-text">
            Your email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputBase}
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-sm font-semibold text-text">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What would you like to chat about?"
          className={`${inputBase} resize-y`}
        />
      </div>

      {state === 'error' && errorMsg && (
        <p role="alert" className="text-sm font-medium text-coral">
          {errorMsg}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <Magnetic>
          <button type="submit" disabled={state === 'sending'} className={buttonPrimary}>
            {state === 'sending' ? 'Sending…' : 'Send message'}
          </button>
        </Magnetic>
        <p className="text-xs text-faint">Replies go straight to your email.</p>
      </div>
    </form>
  )
}

const YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-line/80 bg-surface/75 backdrop-blur-md">
      <div className={`${PAGE} flex flex-wrap items-center justify-between gap-4 py-8 text-sm text-muted`}>
        <p>
          © {YEAR} {profile.name}
        </p>
        <LocalTime />
        <a href="#top" className="link font-semibold text-text">
          Back to shore
        </a>
      </div>
    </footer>
  )
}

const timeFormat = new Intl.DateTimeFormat('en-GB', { timeZone: profile.timeZone, hour: '2-digit', minute: '2-digit' })
const localTime = () => timeFormat.format(new Date())

function LocalTime() {
  const [time, setTime] = useState(localTime)
  useEffect(() => {
    const id = window.setInterval(() => setTime(localTime()), 15_000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <p className="flex items-center gap-2">
      <span aria-hidden="true" className="inline-block size-2 rounded-full bg-cobalt" />
      Jakarta harbor time: <span className="font-mono font-semibold text-text">{time}</span> {profile.timeZoneLabel}
    </p>
  )
}
