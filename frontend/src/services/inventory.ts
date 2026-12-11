import { http } from './http'
import type { InventoryItem } from '../types/shop'

export function fetchInventory(signal?: AbortSignal): Promise<InventoryItem[]> {
  return http.get<InventoryItem[]>('/inventory', undefined, signal)
}
