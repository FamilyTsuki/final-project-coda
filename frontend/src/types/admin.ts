import type { Role } from './roles'
import type { OrderStatus } from './shop'

export type AdminUser = {
  id: number
  pseudo: string
  email: string
  role: Role | string
  date_creation: string
}

export type AdminStats = {
  ventes_jour: number
  commandes: number
  citoyens_actifs: number
  ventes_7_jours: { jour: string; total: number }[]
  commandes_en_preparation: number
  produits_en_rupture: number
}

export type AdminOrderSummary = {
  id: number
  date_commande: string
  total: number
  statut: OrderStatus
  articles: number
  paiement: string | null
  client: string
}

export type PaginatedOrders = {
  commandes: AdminOrderSummary[]
  page: number
  pages: number
  total: number
}

export type DiscountType = 'pourcentage' | 'montant'

export type DiscountScope = 'tous' | 'vivres' | 'equipement' | 'armes' | 'editeurs'

export type DiscountCode = {
  id: number
  code: string
  type: DiscountType
  valeur: number
  portee: DiscountScope | string
  utilisations: number
  utilisations_max: number | null
  expiration: string | null
  actif: boolean
}

export type DiscountInput = {
  code: string
  type: DiscountType
  valeur: number
  utilisations_max: number | null
  portee: DiscountScope
  expiration: string | null
}
