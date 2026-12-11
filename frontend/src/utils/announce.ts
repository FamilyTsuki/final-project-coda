export const LIVE_ANNOUNCER_ID = 'live-announcer'

const ANNOUNCE_DELAY_MS = 100

export function announce(text: string) {
  const region = document.getElementById(LIVE_ANNOUNCER_ID)
  if (!region) {
    return
  }
  region.textContent = ''
  window.setTimeout(() => {
    region.textContent = text
  }, ANNOUNCE_DELAY_MS)
}
