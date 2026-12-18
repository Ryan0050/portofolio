import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

let transitionTimer = 0

export function getTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function setTheme(next: Theme) {
  const isDark = next === 'dark'
  const root = document.documentElement
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!reduced) {
    root.classList.add('theme-transitioning')
    window.clearTimeout(transitionTimer)
    transitionTimer = window.setTimeout(() => {
      root.classList.remove('theme-transitioning')
    }, 1400)
  }

  root.classList.toggle('dark', isDark)
  try {
    localStorage.setItem('theme', next)
  } catch {
    // Ignore storage errors in restricted contexts.
  }
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', isDark ? '#040c18' : '#f5f9ff')
  window.dispatchEvent(new CustomEvent<Theme>('theme-change', { detail: next }))
}

export function toggleTheme(): Theme {
  const next: Theme = getTheme() === 'dark' ? 'light' : 'dark'
  setTheme(next)
  return next
}

export function useTheme() {
  const [theme, setLocal] = useState<Theme>(getTheme)

  useEffect(() => {
    const onChange = (e: Event) => setLocal((e as CustomEvent<Theme>).detail)
    window.addEventListener('theme-change', onChange)
    return () => window.removeEventListener('theme-change', onChange)
  }, [])

  return [theme, toggleTheme] as const
}
