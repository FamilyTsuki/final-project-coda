import { getProducts, type Product } from './products'

const API_URL = import.meta.env.VITE_API_URL || '/api'
const GUEST_CART_STORAGE_KEY = 'cendres_guest_cart'

export type GuestCartEntry = {
  produit_id: number
  quantite: number
}

export type CartItem = {
  produit_id: number
  quantite: number
  nom: string
  description: string | null
  prix: number
  stock: number
  sous_total: number
  stock_insuffisant: boolean
}

export type CartResponse = {
  items: CartItem[]
  total: number
  totalItems: number
}

export type PromoInfo = {
  code: string
  pourcentage: number
}

export type OrderLine = {
  commande_id: number
  produit_id: number
  quantite: number
  prix_unitaire: number
  boutique__produits: {
    nom: string
  }
}

export type CheckoutOrder = {
  id: number
  user_id: number
  code_promo_id: number | null
  statut: string
  total: number
  date_commande: string
  boutique__code_promos: {
    code: string
    pourcentage: number
  } | null
  boutique__lignes_commande: OrderLine[]
}

export type CheckoutResponse = {
  message: string
  commande: CheckoutOrder
  cart: CartResponse
}

export function readGuestCart(): GuestCartEntry[] {
  try {
    const raw = window.localStorage.getItem(GUEST_CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []

    const byProduct = new Map<number, number>()
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue
      const record = entry as { produit_id?: unknown; quantite?: unknown }
      const produitId = Number(record.produit_id)
      const quantite = Number(record.quantite)
      if (
        Number.isInteger(produitId) &&
        produitId > 0 &&
        Number.isInteger(quantite) &&
        quantite > 0
      ) {
        byProduct.set(produitId, (byProduct.get(produitId) ?? 0) + quantite)
      }
    }

    return Array.from(byProduct.entries()).map(([produit_id, quantite]) => ({
      produit_id,
      quantite,
    }))
  } catch {
    return []
  }
}

export function writeGuestCart(entries: GuestCartEntry[]): void {
  try {
    if (entries.length === 0) {
      window.localStorage.removeItem(GUEST_CART_STORAGE_KEY)
      return
    }
    window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(entries))
  } catch {
    // Ignore storage quota/access errors
  }
}

export function clearGuestCart(): void {
  try {
    window.localStorage.removeItem(GUEST_CART_STORAGE_KEY)
  } catch {
    // Ignore storage access errors
  }
}

export function buildGuestCartFromProducts(
  entries: GuestCartEntry[],
  products: Product[],
): CartResponse {
  const productsById = new Map(products.map((p) => [p.id, p]))
  const validEntries: GuestCartEntry[] = []
  const items: CartItem[] = []

  for (const entry of entries) {
    const product = productsById.get(entry.produit_id)
    if (!product) continue
    validEntries.push(entry)
    items.push({
      produit_id: product.id,
      quantite: entry.quantite,
      nom: product.nom,
      description: product.description,
      prix: product.prix,
      stock: product.stock,
      sous_total: product.prix * entry.quantite,
      stock_insuffisant: entry.quantite > product.stock,
    })
  }

  if (validEntries.length !== entries.length) {
    writeGuestCart(validEntries)
  }

  items.sort((a, b) => a.produit_id - b.produit_id)

  const total = items.reduce((sum, item) => sum + item.sous_total, 0)
  const totalItems = items.reduce((sum, item) => sum + item.quantite, 0)

  return { items, total, totalItems }
}

export const EMPTY_CART: CartResponse = {
  items: [],
  total: 0,
  totalItems: 0,
}

export async function fetchGuestCart(): Promise<CartResponse> {
  const entries = readGuestCart()
  if (entries.length === 0) {
    return EMPTY_CART
  }
  const products = await getProducts()
  return buildGuestCartFromProducts(entries, products)
}

async function findProduct(produitId: number): Promise<Product> {
  const products = await getProducts()
  const product = products.find((p) => p.id === produitId)
  if (!product) {
    throw new Error('Produit introuvable')
  }
  return product
}

function checkStock(product: Product, quantite: number): void {
  if (product.stock <= 0) {
    throw new Error('Produit en rupture de stock')
  }
  if (quantite > product.stock) {
    throw new Error(
      `Stock insuffisant : seulement ${product.stock} exemplaire(s) disponible(s)`,
    )
  }
}

function setGuestQuantity(produitId: number, quantite: number): void {
  const entries = readGuestCart()
  if (quantite <= 0) {
    writeGuestCart(entries.filter((e) => e.produit_id !== produitId))
    return
  }

  const exists = entries.some((e) => e.produit_id === produitId)
  const nextEntries = exists
    ? entries.map((e) => (e.produit_id === produitId ? { ...e, quantite } : e))
    : [...entries, { produit_id: produitId, quantite }]
  writeGuestCart(nextEntries)
}

export async function addToGuestCart(produitId: number, quantite = 1): Promise<void> {
  if (!Number.isInteger(quantite) || quantite <= 0) {
    throw new Error('Quantité invalide')
  }
  const product = await findProduct(produitId)
  const actuelle = readGuestCart().find((e) => e.produit_id === produitId)?.quantite ?? 0
  const nextQuantite = actuelle + quantite
  checkStock(product, nextQuantite)
  setGuestQuantity(produitId, nextQuantite)
}

export async function updateGuestCartItem(produitId: number, quantite: number): Promise<void> {
  if (!Number.isInteger(quantite) || quantite < 0) {
    throw new Error('Quantité invalide')
  }
  if (quantite <= 0) {
    setGuestQuantity(produitId, 0)
    return
  }
  const product = await findProduct(produitId)
  checkStock(product, quantite)
  setGuestQuantity(produitId, quantite)
}

export function removeFromGuestCart(produitId: number): void {
  setGuestQuantity(produitId, 0)
}

async function extractErrorMessage(response: Response, fallback: string): Promise<string> {
  const data = await response.json().catch(() => null)
  if (data && typeof data === 'object') {
    const record = data as { error?: unknown; message?: unknown }
    if (typeof record.error === 'string' && record.error) return record.error
    if (typeof record.message === 'string' && record.message) return record.message
  }
  return fallback
}

export async function fetchCart(): Promise<CartResponse> {
  const response = await fetch(`${API_URL}/cart`, {
    credentials: 'include',
  })
  if (!response.ok) {
    throw new Error(await extractErrorMessage(response, 'Impossible de charger le panier'))
  }
  return response.json()
}

export async function mergeCart(items: GuestCartEntry[]): Promise<CartResponse> {
  const response = await fetch(`${API_URL}/cart/merge`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items }),
  })
  if (!response.ok) {
    throw new Error(await extractErrorMessage(response, 'Impossible de synchroniser le panier'))
  }
  return response.json()
}

export async function addToCart(produit_id: number, quantite = 1): Promise<CartResponse> {
  const response = await fetch(`${API_URL}/cart/items`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ produit_id, quantite }),
  })
  if (!response.ok) {
    throw new Error(await extractErrorMessage(response, "Impossible d'ajouter au panier"))
  }
  return response.json()
}

export async function updateCartItem(produit_id: number, quantite: number): Promise<CartResponse> {
  const response = await fetch(`${API_URL}/cart/items/${produit_id}`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantite }),
  })
  if (!response.ok) {
    throw new Error(await extractErrorMessage(response, 'Impossible de modifier la quantité'))
  }
  return response.json()
}

export async function removeCartItem(produit_id: number): Promise<CartResponse> {
  const response = await fetch(`${API_URL}/cart/items/${produit_id}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  if (!response.ok) {
    throw new Error(await extractErrorMessage(response, "Impossible de supprimer l'article"))
  }
  return response.json()
}

export async function clearCart(): Promise<CartResponse> {
  const response = await fetch(`${API_URL}/cart`, {
    method: 'DELETE',
    credentials: 'include',
  })
  if (!response.ok) {
    throw new Error(await extractErrorMessage(response, 'Impossible de vider le panier'))
  }
  return response.json()
}

export async function checkPromoCode(code: string): Promise<PromoInfo> {
  const response = await fetch(`${API_URL}/cart/promo/${encodeURIComponent(code.trim())}`, {
    credentials: 'include',
  })
  if (!response.ok) {
    throw new Error(await extractErrorMessage(response, 'Code promo invalide ou expiré'))
  }
  return response.json()
}

export async function checkoutCart(code_promo?: string): Promise<CheckoutResponse> {
  const response = await fetch(`${API_URL}/cart/checkout`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(code_promo ? { code_promo } : {}),
  })
  if (!response.ok) {
    throw new Error(await extractErrorMessage(response, 'Impossible de valider la commande'))
  }
  return response.json()
}
