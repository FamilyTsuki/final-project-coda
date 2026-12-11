export type CatalogProduct = {
  id: number
  id_categorie: number | null
  nom: string
  description: string | null
  prix: number
  stock: number
  likes?: number
  liked?: boolean
  tendance?: number
}

export type PriceHistoryEntry = {
  id: number
  produit_id: number
  ancien_prix: number
  nouveau_prix: number
  date_changement: string
}

export type ProductInput = {
  nom: string
  description: string
  prix: number
  stock: number
  id_categorie: number | null
}

export type CartLine = {
  produit_id: number
  nom: string
  prix: number
  quantite: number
  stock?: number
  tendance?: number
}

export type ServerCart = {
  items: CartLine[]
  total: number
  totalItems: number
}

export type GuestCartEntry = {
  produit_id: number
  quantite: number
}

export type AppliedDiscount = {
  code: string
  pourcentage: number
  date_expiration?: string | null
}

export type DeliverySlot = 'matin' | 'soir'

export type DeliveryInfo = {
  destinataire: string
  secteur: string
  adresse: string
  creneau: DeliverySlot
  instructions: string
}

export type PaymentMethod = 'carte' | 'troc'

export type OrderStatus = 'en_attente' | 'payee' | 'en_preparation' | 'expediee' | 'livree' | 'annulee'

export type OrderLine = {
  produit_id: number
  nom: string
  quantite: number
  prix_unitaire: number
}

export type Order = {
  id: number
  id_facture?: number | null
  statut: OrderStatus
  total: number
  date_commande: string
  lignes: OrderLine[]
  sous_total?: number
  remise?: number
  frais_livraison?: number
  code_promo?: string | null
  pourcentage_remise?: number | null
  paiement?: PaymentMethod | null
  troc?: TradedLine[]
  livraison?: DeliveryInfo | null
  client?: {
    pseudo: string
    email: string
  }
}

export type CreateOrderInput = {
  livraison: DeliveryInfo
  code_promo: string | null
}

export type TradedLine = {
  produit_id: number | null
  nom: string
  quantite: number
  prix_unitaire: number
}

export type TradeLine = {
  produit_id: number
  quantite: number
}

export type PaymentInput = {
  methode: PaymentMethod
  facture_auto: boolean
  troc?: TradeLine[]
}

export type InventoryItem = {
  produit_id: number
  quantite: number
  date_acquisition: string
  produit: {
    id: number
    nom: string
    description: string | null
    prix: number
    categorie: string | null
  }
}
