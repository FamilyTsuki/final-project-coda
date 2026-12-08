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
  id_facture?: number | null
  date_commande: string
  total: number
  statut: OrderStatus
  articles: number
  paiement: string | null
  client: string
  client_email?: string
}

export type PaginatedOrders = {
  commandes: AdminOrderSummary[]
  page: number
  pages: number
  total: number
}

export type DiscountCode = {
  id: number
  code: string
  pourcentage: number
  date_expiration: string | null
  actif: boolean
}

export type DiscountInput = {
  code: string
  pourcentage: number
  date_expiration: string | null
}

export type ContactMessage = {
  id: number
  nom: string
  email: string
  sujet: string
  contenu: string
  date_envoi: string
  ouvert: boolean
}