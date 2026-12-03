import { http } from './http'

export function logout(): Promise<{ message: string }> {
  return http.post<{ message: string }>('/auth/logout')
}
