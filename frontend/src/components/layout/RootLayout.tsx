import { Outlet, ScrollRestoration } from 'react-router'
import { LIVE_ANNOUNCER_ID } from '../../utils/announce'
import '../../assets/css/ui.css'

export function RootLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
      <div
        id={LIVE_ANNOUNCER_ID}
        className="visually-hidden"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      />
    </>
  )
}
