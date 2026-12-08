import { http } from './http'
import type {
  AdminStats,
  AdminUser,
  ContactMessage,
  DiscountCode,
  DiscountInput,
  PaginatedOrders,
} from '../types/admin'
import type { Role } from '../types/roles'
import type { OrderStatus } from '../types/shop'

export function fetchAdminStats(signal?: AbortSignal): Promise<AdminStats> {
  return http.get<AdminStats>('/admin/stats', undefined, signal)
}

export function fetchAdminUsers(signal?: AbortSignal): Promise<AdminUser[]> {
  return http.get<AdminUser[]>('/admin/users', undefined, signal)
}

export function updateUserRole(userId: number, role: Role): Promise<AdminUser> {
  return http.patch<AdminUser>(`/admin/users/${userId}/role`, { role })
}

export function deleteAdminUser(userId: number): Promise<void> {
  return http.delete<void>(`/admin/users/${userId}`)
}

export function fetchAdminOrders(
  statut: OrderStatus | undefined,
  page: number,
  signal?: AbortSignal,
): Promise<PaginatedOrders> {
  return http.get<PaginatedOrders>('/admin/orders', { statut, page }, signal)
}

export function updateOrderStatus(orderId: number, statut: OrderStatus): Promise<void> {
  return http.patch<void>(`/admin/orders/${orderId}`, { statut })
}

export function fetchDiscounts(signal?: AbortSignal): Promise<DiscountCode[]> {
  return http.get<DiscountCode[]>('/admin/discounts', undefined, signal)
}

export function createDiscount(input: DiscountInput): Promise<DiscountCode> {
  return http.post<DiscountCode>('/admin/discounts', input)
}

export function setDiscountActive(discountId: number, actif: boolean): Promise<DiscountCode> {
  return http.patch<DiscountCode>(`/admin/discounts/${discountId}`, { actif })
}

export function fetchContactMessages(signal?: AbortSignal): Promise<ContactMessage[]> {
  return http.get<ContactMessage[]>('/contact', undefined, signal)
}

export function setMessageOuvert(messageId: number, ouvert: boolean): Promise<ContactMessage> {
  return http.patch<ContactMessage>(`/contact/${messageId}`, { ouvert })
}