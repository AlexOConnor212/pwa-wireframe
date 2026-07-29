/**
 * Auth adapter — the only file that knows how your backend authenticates.
 *
 * Three modes, chosen by `auth.mode` in app.config.ts:
 *   'none'    — wireframe/demo: any credentials succeed, nothing is sent
 *   'session' — cookie session; credentials travel with every later request
 *   'token'   — bearer token from the login response, kept in localStorage
 *
 * Swap in a different backend by editing the three functions below; nothing
 * else in the app touches auth transport.
 */
import axios from 'axios'
import appConfig from '../../app.config'
import type { User } from '@/stores/AuthStore'

const { mode, endpoints, tenantField, tenantValue, tokenStorageKey, tokenStorage } = appConfig.auth

const authClient = axios.create({
  baseURL: appConfig.api.baseUrl,
  headers: { 'Content-Type': 'application/json' },
  // Session cookies must be sent cross-request; harmless in token mode.
  withCredentials: mode === 'session',
})

/** sessionStorage by default — a token shouldn't outlive the tab on a shared device. */
function store(): Storage | null {
  try {
    return tokenStorage === 'local' ? localStorage : sessionStorage
  } catch {
    return null
  }
}

export function readToken(): string | null {
  if (mode !== 'token') return null
  try {
    return store()?.getItem(tokenStorageKey) ?? null
  } catch {
    return null
  }
}

function writeToken(token: string | null): void {
  try {
    if (token) store()?.setItem(tokenStorageKey, token)
    else store()?.removeItem(tokenStorageKey)
  } catch {
    // Private mode / storage disabled — the session simply won't survive a reload.
  }
}

export function clearToken(): void {
  writeToken(null)
}

/**
 * Map a backend's user payload to the app's User. Backends disagree wildly
 * here (uid/id, name/display_name/username) — one place to reconcile it.
 */
function toUser(payload: Record<string, unknown> | null | undefined): User | null {
  if (!payload) return null
  const id = (payload.id ?? payload.uid ?? payload.user_id) as number | string | undefined
  const name = (payload.name ?? payload.display_name ?? payload.username ?? payload.login) as
    | string
    | undefined
  if (id === undefined && !name) return null
  return { id: id ?? 0, name: name ?? String(id), email: (payload.email as string) ?? null }
}

export async function login(username: string, password: string, tenant?: string): Promise<User> {
  if (mode === 'none') {
    return { id: 0, name: username || '[Signed-in user]' }
  }

  const credentials: Record<string, unknown> = { login: username, username, password }
  if (tenantField) credentials[tenantField] = tenant || tenantValue

  const response = await authClient.post(endpoints.login, credentials)
  const body = response.data?.result ?? response.data

  // Some backends answer 200 with an error body (JSON-RPC style).
  if (response.data?.error) {
    throw new Error(response.data.error?.data?.message || 'Sign-in failed')
  }

  if (mode === 'token') {
    const token = body?.token ?? body?.access_token
    if (!token) throw new Error('Sign-in succeeded but no token was returned')
    writeToken(token)
  }

  const user = toUser(body?.user ?? body)
  if (!user) throw new Error('Sign-in succeeded but no user was returned')
  return user
}

/** Current user, or null when there's no valid session. */
export async function getSession(): Promise<User | null> {
  if (mode === 'none') return { id: 0, name: '[Signed-in user]' }
  if (mode === 'token' && !readToken()) return null

  const response = await authClient.post(
    endpoints.session,
    {},
    mode === 'token' ? { headers: { Authorization: `Bearer ${readToken()}` } } : undefined,
  )
  if (response.data?.error) return null
  const body = response.data?.result ?? response.data
  return toUser(body?.user ?? body)
}

export async function logout(): Promise<void> {
  if (mode === 'none') return
  // `authClient` has no token interceptor, so send it explicitly — otherwise the
  // backend sees an anonymous request, can't revoke, and the token stays valid
  // until it expires even though the user has signed out.
  const token = readToken()
  try {
    await authClient.post(
      endpoints.logout,
      {},
      token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
    )
  } finally {
    // Always drop local state, even if the backend call failed.
    clearToken()
  }
}
