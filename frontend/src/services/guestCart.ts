import { fetchCatalog } from './catalog'
import type { CartLine, CatalogProduct, GuestCartEntry } from '../types/shop'

// Panier des visiteurs : seuls les identifiants et quantités sont stockés.
// Nom, prix et stock sont relus depuis le catalogue pour rester à jour.
const STORAGE_KEY = 'cendres.panier'

function isEntry(value: unknown): value is GuestCartEntry {
  if (!value || typeof value !== 'object') return false
  const { produit_id, quantite } = value as Record<string, unknown>
  return [produit_id, quantite].every((n) => Number.isSafeInteger(n) && (n as number) > 0)
}

export function readGuestCart(): GuestCartEntry[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isEntry) : []
  } catch {
    return []
  }
}

function writeGuestCart(entries: GuestCartEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    throw new Error('Impossible d’enregistrer le panier sur cet appareil.')
  }
}

export function clearGuestCart(): void {
  localStorage.removeItem(STORAGE_KEY)
}

function toLines(entries: GuestCartEntry[], products: CatalogProduct[]): CartLine[] {
  return entries.flatMap(({ produit_id, quantite }) => {
    const product = products.find((candidate) => candidate.id === produit_id)
    if (!product) return [] // produit retiré du catalogue
    return [{ produit_id, quantite, nom: product.nom, prix: product.prix, stock: product.stock }]
  })
}

export async function fetchGuestCart(): Promise<CartLine[]> {
  const entries = readGuestCart()
  if (entries.length === 0) return []
  return toLines(entries, await fetchCatalog())
}

// Fixe la quantité d'un produit, avec les mêmes contrôles de stock que le serveur.
async function setGuestQuantity(
  productId: number,
  nextQuantity: (current: number) => number,
): Promise<CartLine[]> {
  const products = await fetchCatalog()
  const product = products.find((candidate) => candidate.id === productId)
  if (!product) throw new Error('Produit introuvable')
  if (product.stock <= 0) throw new Error('Produit en rupture de stock')

  const entries = readGuestCart()
  const existing = entries.find((entry) => entry.produit_id === productId)
  const quantite = nextQuantity(existing?.quantite ?? 0)
  if (quantite > product.stock) {
    throw new Error(`Stock insuffisant : seulement ${product.stock} exemplaire(s) disponible(s)`)
  }

  if (existing) existing.quantite = quantite
  else entries.push({ produit_id: productId, quantite })
  writeGuestCart(entries)
  return toLines(entries, products)
}

export function addGuestItem(productId: number, quantity: number): Promise<CartLine[]> {
  return setGuestQuantity(productId, (current) => current + quantity)
}

export function updateGuestItem(productId: number, quantity: number): Promise<CartLine[]> {
  return setGuestQuantity(productId, () => quantity)
}

export async function removeGuestItem(productId: number): Promise<CartLine[]> {
  writeGuestCart(readGuestCart().filter((entry) => entry.produit_id !== productId))
  return fetchGuestCart()
}
