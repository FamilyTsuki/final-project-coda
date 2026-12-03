import type { ActionFunctionArgs } from 'react-router'
import { applyDiscount, clearDiscount, removeItem, updateQuantity } from '../context/cartStore'
import { errorMessage } from '../services/http'

export type PanierActionResult = { error: string | null }

export async function panierAction({ request }: ActionFunctionArgs): Promise<PanierActionResult> {
  const form = await request.formData()
  const productId = Number(form.get('produit_id'))
  try {
    switch (form.get('intent')) {
      case 'quantity':
        await updateQuantity(productId, Number(form.get('quantite')))
        break
      case 'remove':
        await removeItem(productId)
        break
      case 'discount':
        await applyDiscount(String(form.get('code') ?? '').trim().toUpperCase())
        break
      case 'discount-clear':
        clearDiscount()
        break
      default:
        return { error: 'Action inconnue.' }
    }
    return { error: null }
  } catch (caught) {
    return { error: errorMessage(caught) }
  }
}
