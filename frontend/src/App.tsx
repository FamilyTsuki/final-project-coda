import { RouterProvider } from 'react-router/dom'
import { router } from './routes/routes'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartProvider'
import { SulfurProvider } from './context/SulfurProvider'
import { useEffect } from 'react'
import { sendLogBeacon } from './services/beaconLogger'


function App() {
  useEffect(() => {
    const handlePageHide = () => {
      sendLogBeacon('auth', {
        action: 'fermeture_onglet',
        details: window.location.pathname,
      })
    }

    window.addEventListener('pagehide', handlePageHide)
    return () => window.removeEventListener('pagehide', handlePageHide)
  }, [])
  return (
    <AuthProvider>
      <CartProvider>
        <SulfurProvider>
          <RouterProvider router={router} />
        </SulfurProvider>
      </CartProvider>
    </AuthProvider>
  )
}

export default App