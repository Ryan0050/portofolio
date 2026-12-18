/** Show a short message in the toast area. */
export function toast(message: string) {
  window.dispatchEvent(new CustomEvent('toast', { detail: message }))
}

export async function copyEmail(email: string) {
  try {
    await navigator.clipboard.writeText(email)
    toast('Email address copied')
  } catch {
    toast(`Couldn't copy automatically. The address is ${email}`)
  }
}

export const isMac = () => /Mac|iPhone|iPad/.test(navigator.userAgent)

/** Open a project's case-study sheet from anywhere on the page. */
export const openProject = (slug: string) => window.dispatchEvent(new CustomEvent('open-project', { detail: slug }))
