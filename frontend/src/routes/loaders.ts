import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router'
import { fetchMe } from '../services/auth'
import { getProducts, type Product } from '../services/products'
import {
  addToCart,
  addToGuestCart,
  checkPromoCode,
  checkoutCart,
  clearCart,
  clearGuestCart,
  EMPTY_CART,
  fetchCart,
  fetchGuestCart,
  mergeCart,
  readGuestCart,
  removeCartItem,
  removeFromGuestCart,
  updateCartItem,
  updateGuestCartItem,
  type CheckoutOrder,
} from '../services/cart'

// Chargé sur la route racine : panier (BDD si connecté, localStorage sinon)
export async function rootLoader() {
  const user = await fetchMe().catch(() => null)
  try {
    if (!user) return { user, cart: await fetchGuestCart() }
    // Connexion : on fusionne le panier invité dans la BDD
    const guestEntries = readGuestCart()
    if (guestEntries.length > 0) {
      const cart = await mergeCart(guestEntries)
      clearGuestCart()
      return { user, cart }
    }
    return { user, cart: await fetchCart() }
  } catch {
    return { user, cart: EMPTY_CART }
  }
}

export async function homeLoader() {
  try {
    return { products: await getProducts(), error: '' }
  } catch (err) {
    return { products: [] as Product[], error: (err as Error).message }
  }
}

// Code promo passé dans l'URL : /panier?promo=VAPEUR10
export async function panierLoader({ request }: LoaderFunctionArgs) {
  const code = new URL(request.url).searchParams.get('promo')?.trim()
  if (!code) return { promo: null, promoError: '' }
  try {
    return { promo: await checkPromoCode(code), promoError: '' }
  } catch (err) {
    return { promo: null, promoError: (err as Error).message }
  }
}

export type PanierActionData = {
  error?: string
  message?: string
  order?: CheckoutOrder
}

export async function panierAction({ request }: ActionFunctionArgs): Promise<PanierActionData> {
  const formData = await request.formData()
  const intent = formData.get('intent')
  const produitId = Number(formData.get('produit_id'))
  const quantite = Number(formData.get('quantite'))
  const user = await fetchMe().catch(() => null)

  try {
    switch (intent) {
      case 'add':
        if (user) {
          await addToCart(produitId)
        } else {
          await addToGuestCart(produitId)
        }
        return { message: `« ${formData.get('nom')} » ajouté au panier.` }
      case 'update':
        if (user) {
          await updateCartItem(produitId, quantite)
        } else {
          await updateGuestCartItem(produitId, quantite)
        }
        return {}
      case 'remove':
        if (user) {
          await removeCartItem(produitId)
        } else {
          removeFromGuestCart(produitId)
        }
        return { message: 'Article retiré du panier.' }
      case 'clear':
        if (user) {
          await clearCart()
        } else {
          clearGuestCart()
        }
        return { message: 'Le panier a été vidé.' }
      case 'checkout': {
        if (!user) return { error: 'Connectez-vous pour payer votre commande.' }
        const codePromo = String(formData.get('code_promo') ?? '') || undefined
        const { commande } = await checkoutCart(codePromo)
        return { order: commande, message: `Commande n°${commande.id} validée.` }
      }
      default:
        return { error: 'Action inconnue' }
    }
  } catch (err) {
    return { error: (err as Error).message }
  }
}
