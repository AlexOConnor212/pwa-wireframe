/**
 * The app's single API client instance. Import this, not axios.
 *
 *   import api from '@/api/api'
 *   const { data } = await api.get<Thing[]>('/things')
 */
import appConfig from '../../app.config'
import { createApiClient } from './api_client'
import { readToken } from './auth'

const api = createApiClient({
  baseURL: appConfig.api.baseUrl,
  prefix: appConfig.api.prefix,
  timeout: appConfig.api.timeout,
  // Cookies only for cookie-session auth — never sent in token mode.
  withCredentials: appConfig.auth.mode === 'session',
  getToken: () => (appConfig.auth.mode === 'token' ? readToken() : null),
  csrfCookie: appConfig.api.csrf.cookieName,
  csrfHeader: appConfig.api.csrf.headerName,
  onUnauthorized: () => {
    // The session is gone server-side; clear it here too, or the guard keeps
    // letting the user back into a shell whose every request fails.
    // Imported lazily: this module is constructed before the router and stores.
    Promise.all([import('@/stores/AuthStore'), import('@/router')]).then(
      ([{ useAuthStore }, { default: router }]) => {
        useAuthStore().logout()
        const current = router.currentRoute.value
        if (current.path !== '/login') {
          router.push({ path: '/login', query: { next: current.fullPath } })
        }
      },
    )
  },
})

export default api
