import { http } from './http'
import type {
  CatalogProduct,
  Category,
  LikeResult,
  PriceHistoryEntry,
  ProductInput,
} from '../types/shop'

export function fetchCatalog(signal?: AbortSignal): Promise<CatalogProduct[]> {
  return http.get<CatalogProduct[]>('/products', undefined, signal)
}

export async function fetchCategories(signal?: AbortSignal): Promise<Category[]> {
  try {
    return await http.get<Category[]>('/categories', undefined, signal)
  } catch {
    return []
  }
}

export function fetchPriceHistory(productId: number, signal?: AbortSignal): Promise<PriceHistoryEntry[]> {
  return http.get<PriceHistoryEntry[]>(`/products/${productId}/price-history`, undefined, signal)
}

export function toggleLike(productId: number): Promise<LikeResult> {
  return http.post<LikeResult>(`/products/${productId}/like`)
}

export function createProduct(input: ProductInput): Promise<CatalogProduct> {
  return http.post<CatalogProduct>('/products', input)
}

export function updateProduct(productId: number, input: ProductInput): Promise<CatalogProduct> {
  return http.put<CatalogProduct>(`/products/${productId}`, input)
}

export function deleteProduct(productId: number): Promise<void> {
  return http.delete<void>(`/products/${productId}`)
}
