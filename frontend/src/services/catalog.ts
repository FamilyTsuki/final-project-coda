import { API_URL, ApiError, http } from './http'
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

export function recordProductView(productId: number): Promise<{ prix: number }> {
  return http.post<{ prix: number }>(`/products/${productId}/view`)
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

const imageVersions = new Map<number, number>()

function imageEndpoint(productId: number): string {
  return `${API_URL}/products/${productId}/image`
}

export function productImageUrl(productId: number): string {
  const version = imageVersions.get(productId)
  if (version === undefined) {
    return imageEndpoint(productId)
  }
  return `${imageEndpoint(productId)}?v=${version}`
}

export async function uploadProductImage(productId: number, image: Blob): Promise<void> {
  const response = await fetch(imageEndpoint(productId), {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'image/webp' },
    body: image,
  })
  if (!response.ok) {
    throw new ApiError('Envoi de l’image impossible.', response.status)
  }
  imageVersions.set(productId, Date.now())
}
