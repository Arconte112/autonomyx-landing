/*
 * De dónde llega quien toca «Agendar una demostración» (28/12). Se calcula al hacer clic, con la página de
 * procedencia o utm_source, y se añade al enlace /ir/demostracion como una categoría. No guarda nada en el navegador.
 */
export function clickSource(): string {
  if (navigator.webdriver) return 'prueba'
  const utm = new URLSearchParams(window.location.search).get('utm_source')?.toLowerCase()
  if (utm && /^[a-z0-9_-]{1,30}$/.test(utm)) return utm
  if (!document.referrer) return 'directo'
  try {
    const host = new URL(document.referrer).hostname
    if (host === window.location.hostname) return 'interno'
    return ['google', 'bing', 'instagram', 'linkedin', 'facebook', 'chatgpt', 'whatsapp'].find((name) => host.includes(name)) ?? 'otro'
  } catch { return 'otro' }
}

export function tagBookingLinks() {
  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest?.('a[href^="/ir/demostracion"]') as HTMLAnchorElement | null
    if (!link) return
    const url = new URL(link.href)
    url.searchParams.set('o', clickSource())
    link.href = url.pathname + url.search
  }, true)
}
