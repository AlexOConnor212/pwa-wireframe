/**
 * APP CONFIG — everything a deployment changes that ISN'T branding.
 *
 * Backend location, auth style, navigation, feature toggles. Like
 * `brand.config.ts` this is plain data with no Vue/browser imports, because
 * `vite.config.ts` reads it too (for the dev/preview proxy).
 *
 * Values here are deliberately unassigned or generic — this is a wireframe, not
 * a product. Wire `api.baseUrl` to a real backend and replace the placeholder
 * nav entries with your own screens.
 */

export type AuthMode = 'session' | 'token' | 'none'

export interface NavItem {
  /** Route path. Keep it stable — it ends up in bookmarks and the service worker. */
  path: string
  /** Route name used by `router.push({ name })`. */
  name: string
  /** Home-screen / drawer label. Null → the placeholder "[Feature]" label. */
  label: string | null
  /** Material Design Icon name, e.g. 'mdi-package-variant'. */
  icon: string | null
  /** Hide without deleting — handy per customer. */
  enabled: boolean
  /** Requires a logged-in session (the router guard reads this). */
  requiresAuth: boolean
}

export interface AppConfig {
  api: {
    /**
     * Backend root.
     * '' (empty) = same-origin, requests go through the Vite proxy below —
     * the simplest way to avoid the browser CORS block on credentialed login.
     * An absolute URL works only if that backend sends CORS headers.
     * NOTE: the Vite proxy is dev/preview only; in production put the app and
     * the API behind one reverse proxy, or use an absolute URL + CORS.
     */
    baseUrl: string
    /** Path prefix for application endpoints. */
    prefix: string
    /** Milliseconds before a request is abandoned. */
    timeout: number
    /**
     * Paths the dev/preview server forwards to `proxyTarget`. Only used by
     * `vite.config.ts`; harmless in the browser bundle.
     */
    proxyPaths: string[]
    /** Where those paths go. Override with the VITE_API_TARGET env var. */
    proxyTarget: string
    /**
     * CSRF defence for cookie-session auth. Cookies ride along automatically,
     * so without this a page on another origin can make a signed-in user's
     * browser perform state-changing requests; `SameSite` on the session cookie
     * is the browser's mitigation, but it is not a control this app asserts.
     *
     * Set both names to enable the double-submit pattern: the value of
     * `cookieName` is copied into `headerName` on every mutating request, and
     * the backend rejects mismatches. Null/null = disabled (safe only for
     * token auth or a backend that verifies Origin itself).
     */
    csrf: {
      cookieName: string | null
      headerName: string | null
    }
  }

  auth: {
    /**
     * 'session' — cookie session, credentials sent with every request (Django,
     *             Rails, Laravel and friends).
     * 'token'   — bearer token from the login response, kept in the storage
     *             chosen by `tokenStorage` below.
     * 'none'    — no login screen, the guard always passes.
     */
    mode: AuthMode
    /** Endpoints, relative to `api.baseUrl`. Adjust to match your backend. */
    endpoints: {
      login: string
      logout: string
      session: string
    }
    /**
     * Some backends (multi-tenant SaaS, multi-database ERPs) need a tenant name with
     * the credentials. Null → the login form doesn't ask for one.
     */
    tenantField: string | null
    tenantValue: string | null
    /** Storage key for the bearer token when mode is 'token'. */
    tokenStorageKey: string
    /**
     * Where that token lives.
     * 'session' — sessionStorage: gone when the tab closes, so a shared device
     *             doesn't hand the next user a live token. The default.
     * 'local'   — localStorage: survives restarts (nicer on a phone), but any
     *             XSS anywhere in the app can read it, and it outlives the
     *             session on a shared device.
     * Either way a bearer token in JS-readable storage is weaker than an
     * HttpOnly cookie — prefer `mode: 'session'` when the backend supports it.
     */
    tokenStorage: 'session' | 'local'
  }

  /**
   * The app's screens. Each becomes a route AND a home-screen tile AND a nav
   * drawer entry — one list, three surfaces. Replace with real features; the
   * placeholders below render the wireframe PlaceholderView.
   */
  nav: NavItem[]

  features: {
    /** Left navigation drawer (off → home screen only). */
    navDrawer: boolean
    /** Right settings drawer with account + version info. */
    settingsDrawer: boolean
    /** Light/dark toggle in the settings drawer. */
    themeToggle: boolean
    /** Offline-ready service worker + install prompt. */
    pwa: boolean
    /** Show the "unbranded" hint banner while brand.config.ts is empty. */
    wireframeHints: boolean
  }
}

const app: AppConfig = {
  api: {
    baseUrl: '',
    prefix: '/api/v1',
    timeout: 30000,
    proxyPaths: ['/api', '/auth'],
    proxyTarget: 'http://localhost:8000',
    csrf: { cookieName: null, headerName: null },
  },

  auth: {
    mode: 'none',
    endpoints: {
      login: '/auth/login',
      logout: '/auth/logout',
      session: '/auth/session',
    },
    tenantField: null,
    tenantValue: null,
    tokenStorageKey: 'app_token',
    tokenStorage: 'session',
  },

  nav: [
    { path: '/feature-one', name: 'feature-one', label: null, icon: null, enabled: true, requiresAuth: true },
    { path: '/feature-two', name: 'feature-two', label: null, icon: null, enabled: true, requiresAuth: true },
    { path: '/feature-three', name: 'feature-three', label: null, icon: null, enabled: true, requiresAuth: true },
  ],

  features: {
    navDrawer: true,
    settingsDrawer: true,
    themeToggle: true,
    pwa: true,
    wireframeHints: true,
  },
}

export default app
