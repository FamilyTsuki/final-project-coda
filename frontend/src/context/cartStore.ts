// Store du panier, hors de React pour être utilisable aussi par les actions react-router.
// Visiteur : panier dans le localStorage. Connecté : panier en base.
import {
  addCartItem,
  applyDiscountCode,
  fetchCart,
  mergeCart,
  removeCartItem,
  updateCartItem,
} from '../services/cart'
import {
  addGuestItem,
  clearGuestCart,
  fetchGuestCart,
  readGuestCart,
  removeGuestItem,
  updateGuestItem,
} from '../services/guestCart'
import { errorMessage } from '../services/http'
import type { AppliedDiscount, CartLine } from '../types/shop'

type Owner = number | 'guest'

export type CartState = {
  lines: CartLine[]
  loading: boolean
  error: string | null
  discount: AppliedDiscount | null
}

let state: CartState = { lines: [], loading: true, error: null, discount: null }
let owner: Owner | undefined // undefined tant que la session n'est pas connue
const listeners = new Set<() => void>()

function setState(patch: Partial<CartState>) {
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const getSnapshot = () => state

// Les opérations passent une par une : aucun ajout ne peut croiser la fusion,
// et deux clics rapides ne s'écrasent pas. La file attend de connaître la session.
let markReady: () => void
let queue: Promise<unknown> = new Promise<void>((resolve) => {
  markReady = resolve
})

function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const result = queue.then(job)
  queue = result.catch(() => undefined)
  return result
}

function run(job: (current: Owner) => Promise<CartLine[]>): Promise<void> {
  return enqueue(async () => {
    const current = owner!
    const lines = await job(current)
    // Réponse ignorée si la session a changé entre-temps
    if (current === owner) setState({ lines, loading: false, error: null })
  })
}

// À la connexion, le panier local est versé en base puis effacé.
// En cas d'échec il reste sur l'appareil et sera repris au prochain chargement.
async function syncAccountCart(): Promise<CartLine[]> {
  const local = readGuestCart()
  if (local.length === 0) return fetchCart()
  const lines = await mergeCart(local)
  clearGuestCart()
  return lines
}

export function refresh(): Promise<void> {
  return run((current) => (current === 'guest' ? fetchGuestCart() : syncAccountCart())).catch(
    (caught: unknown) => setState({ loading: false, error: errorMessage(caught) }),
  )
}

/** `userId` vaut null pour un visiteur. */
export function setCartOwner(userId: number | null) {
  const next: Owner = userId ?? 'guest'
  if (next === owner) return // évite une double fusion (StrictMode)
  const leavingAccount = typeof owner === 'number'
  owner = next
  setState({
    lines: [],
    loading: true,
    error: null,
    // La remise saisie par un visiteur survit à sa connexion, pas à une déconnexion
    discount: leavingAccount ? null : state.discount,
  })
  markReady()
  void refresh()
}

export function addItem(productId: number, quantity = 1) {
  return run((current) =>
    current === 'guest' ? addGuestItem(productId, quantity) : addCartItem(productId, quantity),
  )
}

export function updateQuantity(productId: number, quantity: number) {
  return run((current) =>
    current === 'guest'
      ? updateGuestItem(productId, quantity)
      : updateCartItem(productId, quantity),
  )
}

export function removeItem(productId: number) {
  return run((current) =>
    current === 'guest' ? removeGuestItem(productId) : removeCartItem(productId),
  )
}

export async function applyDiscount(code: string) {
  setState({ discount: await applyDiscountCode(code) })
}

export function clearDiscount() {
  setState({ discount: null })
}
