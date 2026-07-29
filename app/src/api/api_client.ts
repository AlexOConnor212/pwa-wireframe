/**
 * Generic HTTP client.
 *
 * Backend-agnostic on purpose: it does transport, error normalisation and the
 * two envelope conventions most APIs use. Put your endpoint methods in a
 * subclass or a feature module — don't grow this file per feature.
 *
 * Envelopes unwrapped automatically:
 *   { jsonrpc, result }                → result
 *   { success: true,  data }           → data
 *   { success: false, message, code }  → rejected as ApiError
 */
import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios'

export interface ApiErrorShape {
  success: false
  message: string
  error_code?: string
  details?: unknown
}

export class ApiError extends Error {
  readonly errorCode: string
  readonly details: unknown

  constructor(payload: ApiErrorShape) {
    super(payload.message)
    this.name = 'ApiError'
    this.errorCode = payload.error_code ?? 'UNKNOWN'
    this.details = payload.details
  }
}

/** Plain-language messages for HTML error pages (proxy/gateway failures). */
const HTTP_MESSAGES: Record<number, string> = {
  400: 'Bad request (400) — the request was invalid. Please contact support.',
  401: 'Unauthorized (401) — your session may have expired. Please sign in again.',
  403: 'Access denied (403) — your account may lack the required permission.',
  404: 'Not found (404) — the endpoint is missing. The backend may not be deployed.',
  408: 'Request timeout (408) — the server took too long to respond. Please try again.',
  500: 'Server error (500) — the backend failed. Please contact support.',
  502: 'Bad gateway (502) — the server is unreachable. Please contact support.',
  503: 'Service unavailable (503) — the backend is temporarily down. Please try again later.',
}

export interface ApiClientConfig {
  baseURL: string
  /** Prefixed to every path passed to get/post/put/del. */
  prefix?: string
  timeout?: number
  headers?: Record<string, string>
  /**
   * Send cookies. Defaults to FALSE: enabling it sends the user's session to
   * whatever `baseURL` points at, which is only ever intended for cookie-session
   * auth against your own backend. Opt in explicitly.
   */
  withCredentials?: boolean
  /** Returns the bearer token to attach, or null. */
  getToken?: () => string | null
  /** Double-submit CSRF: copy this cookie's value into `csrfHeader`. */
  csrfCookie?: string | null
  csrfHeader?: string | null
  /** Called on any 401 so the app can clear state and bounce to login. */
  onUnauthorized?: () => void
}

/** Read a cookie value by name; null when absent or cookies are unavailable. */
function readCookie(name: string): string | null {
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
    return match ? decodeURIComponent(match[1]) : null
  } catch {
    return null
  }
}

export class ApiClient {
  private readonly client: AxiosInstance
  private readonly prefix: string

  constructor(config: ApiClientConfig) {
    this.prefix = config.prefix ?? ''
    this.client = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout ?? 30000,
      headers: { 'Content-Type': 'application/json', ...config.headers },
      withCredentials: config.withCredentials ?? false,
    })

    this.client.interceptors.request.use((request) => {
      const token = config.getToken?.()
      if (token) request.headers.Authorization = `Bearer ${token}`

      // CSRF token on state-changing methods only — GETs don't need it, and
      // sending it everywhere widens where it can leak.
      const mutating = !['get', 'head', 'options'].includes((request.method ?? 'get').toLowerCase())
      if (mutating && config.csrfCookie && config.csrfHeader) {
        const csrf = readCookie(config.csrfCookie)
        if (csrf) request.headers[config.csrfHeader] = csrf
      }

      return request
    })

    this.client.interceptors.response.use(
      (response) => this.unwrap(response),
      (error: AxiosError) => this.normaliseError(error, config.onUnauthorized),
    )
  }

  private unwrap(response: AxiosResponse): AxiosResponse {
    const contentType = String(response.headers['content-type'] ?? '')
    const body = response.data as Record<string, unknown> | undefined

    if (contentType.includes('application/json') && body?.jsonrpc && body?.result) {
      response.data = body.result
    }

    const data = response.data as Record<string, unknown> | undefined
    if (data && typeof data === 'object' && 'success' in data) {
      if (data.success === false) {
        return Promise.reject(new ApiError(data as unknown as ApiErrorShape)) as never
      }
      response.data = data.data
    }

    return response
  }

  private normaliseError(error: AxiosError, onUnauthorized?: () => void): Promise<never> {
    const response = error.response

    if (!response) {
      return Promise.reject(
        new ApiError({
          success: false,
          message: error.message || 'Network error — the server could not be reached.',
          error_code: 'NETWORK_ERROR',
        }),
      )
    }

    if (response.status === 401) onUnauthorized?.()

    const contentType = String(response.headers['content-type'] ?? '').toLowerCase()
    if (contentType.startsWith('text/html')) {
      return Promise.reject(
        new ApiError({
          success: false,
          message: HTTP_MESSAGES[response.status] ?? `Unexpected server error (${response.status})`,
          error_code: 'HTTP_ERROR',
        }),
      )
    }

    let body = response.data as Record<string, unknown> | undefined
    if (body?.jsonrpc && body?.result) body = body.result as Record<string, unknown>

    // A `success: false` envelope is a deliberate, user-facing business error —
    // pass its message through untouched.
    if (body && typeof body === 'object' && 'success' in body) {
      return Promise.reject(new ApiError(body as unknown as ApiErrorShape))
    }

    // Anything else is an unhandled backend failure whose text may carry
    // internals (tracebacks, SQL, other users' identifiers). Show the canned
    // message and keep the detail in the console for whoever is debugging.
    const raw = (body?.message as string) || error.message || ''
    if (import.meta.env.DEV) {
      return Promise.reject(
        new ApiError({
          success: false,
          message: raw || HTTP_MESSAGES[response.status] || 'Request failed',
          error_code: 'HTTP_ERROR',
        }),
      )
    }

    if (raw) console.debug('[api] suppressed backend error detail:', raw)
    return Promise.reject(
      new ApiError({
        success: false,
        message: HTTP_MESSAGES[response.status] ?? `Unexpected server error (${response.status})`,
        error_code: 'HTTP_ERROR',
      }),
    )
  }

  get<T>(path: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.get(`${this.prefix}${path}`, config)
  }

  post<T>(path: string, body?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.post(`${this.prefix}${path}`, body, config)
  }

  put<T>(path: string, body?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.put(`${this.prefix}${path}`, body, config)
  }

  del<T>(path: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.delete(`${this.prefix}${path}`, config)
  }

  /** Escape hatch for calls that must skip the prefix (auth, health checks). */
  raw(): AxiosInstance {
    return this.client
  }
}

export function createApiClient(config: ApiClientConfig): ApiClient {
  return new ApiClient(config)
}
