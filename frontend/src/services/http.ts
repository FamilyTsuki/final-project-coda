export const API_URL: string = import.meta.env.VITE_API_URL ?? '/api'

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export type QueryParams = Record<string, string | number | boolean | undefined>

type RequestOptions = {
  method?: HttpMethod
  body?: unknown
  query?: QueryParams
  signal?: AbortSignal
}

const STATUS_MESSAGES: Record<number, string> = {
  400: 'Requête invalide.',
  401: 'Session requise : veuillez vous connecter.',
  403: 'Votre rang ne permet pas cette action.',
  404: 'Ressource introuvable.',
  409: 'Conflit avec les registres existants.',
  429: 'Trop de tentatives, patientez un instant.',
  500: 'Erreur interne du serveur.',
  503: 'Service momentanément indisponible.',
}

function buildUrl(path: string, query?: QueryParams): string {
  const url = `${API_URL}${path}`
  if (!query) return url
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  const search = params.toString()
  return search ? `${url}?${search}` : url
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function readField(source: unknown, key: string): unknown {
  if (source && typeof source === 'object' && key in source) {
    return (source as Record<string, unknown>)[key]
  }
  return undefined
}

function extractMessage(payload: unknown, fallback: string): string {
  const error = readField(payload, 'error')
  if (typeof error === 'string') return error
  const nested = readField(error, 'message')
  if (typeof nested === 'string') return nested
  const message = readField(payload, 'message')
  if (typeof message === 'string') return message
  return fallback
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.'
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, signal } = options
  let response: Response
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      credentials: 'include',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new ApiError('Serveur injoignable, réessayez plus tard.', 0)
  }

  const text = response.status === 204 ? '' : await response.text()
  const payload = text ? parseJson(text) : null

  if (!response.ok) {
    const fallback = STATUS_MESSAGES[response.status] ?? 'Une erreur est survenue.'
    throw new ApiError(extractMessage(payload, fallback), response.status)
  }

  return payload as T
}

export const http = {
  get: <T>(path: string, query?: QueryParams, signal?: AbortSignal) =>
    apiRequest<T>(path, { query, signal }),
  post: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: 'POST', body }),
  put: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: 'PATCH', body }),
  delete: <T>(path: string) => apiRequest<T>(path, { method: 'DELETE' }),
}
