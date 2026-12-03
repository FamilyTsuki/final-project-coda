import type { BadgeTone } from '../ui/Badge'
import type { OrderStatus } from '../../types/shop'

export const ORDER_STATUSES: readonly { value: OrderStatus; label: string; tone: BadgeTone }[] = [
  { value: 'en_attente', label: 'En attente', tone: 'muted' },
  { value: 'payee', label: 'Payée', tone: 'ok' },
  { value: 'en_preparation', label: 'En préparation', tone: 'warn' },
  { value: 'expediee', label: 'Expédiée', tone: 'info' },
  { value: 'livree', label: 'Livrée', tone: 'ok' },
  { value: 'annulee', label: 'Annulée', tone: 'danger' },
]

export function statusInfo(status: string): { label: string; tone: BadgeTone } {
  return ORDER_STATUSES.find((entry) => entry.value === status) ?? { label: status, tone: 'muted' }
}

export function isOrderStatus(value: string): value is OrderStatus {
  return ORDER_STATUSES.some((entry) => entry.value === value)
}
