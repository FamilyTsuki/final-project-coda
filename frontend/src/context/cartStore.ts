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
import { ApiError, errorMessage } from '../services/http'
import type { AppliedDiscount, CartLine } from '../types/shop'

const DISCOUNT_KEY = 'cendres.remise'

function readStoredDiscount(): AppliedDiscount | null {
  try {
    const raw = localStorage.getItem(DISCOUNT_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    const { code, pourcentage } = parsed as Record<string, unknown>
    if (
      typeof code === 'string' &&
      code.trim().length > 0 &&
      typeof pourcentage === 'number' &&
      Number.isInteger(pourcentage) &&
      pourcentage >= 1 &&
      pourcentage <= 100
    ) {
      return { code: code.trim().toUpperCase(), pourcentage }
    }
    return null
  } catch {
    return null
  }
}

function writeStoredDiscount(discount: AppliedDiscount | null): void {
  try {
    if (discount) localStorage.setItem(DISCOUNT_KEY, JSON.stringify(discount))
    else localStorage.removeItem(DISCOUNT_KEY)
  } catch {
    // Stockage local indisponible
  }
}

type Owner = number | 'guest'

export type CartState = {
  lines: CartLine[]
  loading: boolean
  error: string | null
  discount: AppliedDiscount | null
}

let state: CartState = { lines: [], loading: true, error: null, discount: readStoredDiscount() }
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
  owner = next

  if (next === 'guest') {
    writeStoredDiscount(null)
    setState({ lines: [], loading: true, error: null, discount: null })
  } else {
    const stored = state.discount ?? readStoredDiscount()
    setState({ lines: [], loading: true, error: null, discount: stored })
    if (stored) {
      void applyDiscountCode(stored.code)
        .then((fresh) => {
          if (owner !== next) return
          writeStoredDiscount(fresh)
          setState({ discount: fresh })
        })
        .catch((caught: unknown) => {
          if (
            owner === next &&
            caught instanceof ApiError &&
            (caught.status === 401 || caught.status === 403 || caught.status === 404)
          ) {
            clearDiscount()
          }
        })
    }
  }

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
  const discount = await applyDiscountCode(code)
  writeStoredDiscount(discount)
  setState({ discount })
}

export function clearDiscount() {
  writeStoredDiscount(null)
  setState({ discount: null })
}
