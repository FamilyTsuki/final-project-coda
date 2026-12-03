import type { Order } from '../types/shop'

export const COURIER_FEE = 5

export type Totals = {
  sousTotal: number
  remise: number
  frais: number
  total: number
}

type PricedLine = {
  prix: number
  quantite: number
}

export function computeTotals(lines: readonly PricedLine[], pourcentage: number | null): Totals {
  const sousTotal = lines.reduce((sum, line) => sum + line.prix * line.quantite, 0)
  const remise = pourcentage ? Math.floor((sousTotal * pourcentage) / 100) : 0
  const frais = sousTotal > 0 ? COURIER_FEE : 0
  return { sousTotal, remise, frais, total: sousTotal - remise + frais }
}

export function orderTotals(order: Order): Totals {
  const computed = computeTotals(
    order.lignes.map((line) => ({ prix: line.prix_unitaire, quantite: line.quantite })),
    order.pourcentage_remise ?? null,
  )
  return {
    sousTotal: order.sous_total ?? computed.sousTotal,
    remise: order.remise ?? computed.remise,
    frais: order.frais_livraison ?? computed.frais,
    total: order.total,
  }
}

export function countArticles(order: Order): number {
  return order.lignes.reduce((sum, line) => sum + line.quantite, 0)
}
