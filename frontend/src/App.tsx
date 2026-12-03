import { RouterProvider } from 'react-router/dom'
import { router } from './routes/routes'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartProvider'
import { SulfurProvider } from './context/SulfurProvider'

function App() {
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