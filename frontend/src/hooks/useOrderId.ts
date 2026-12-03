import { useParams } from 'react-router'

export const MISSING_ORDER = 'Numéro de commande invalide.'

export function useOrderId(): number | null {
  const { orderId } = useParams()
  const id = Number(orderId)
  return Number.isInteger(id) && id > 0 ? id : null
}
