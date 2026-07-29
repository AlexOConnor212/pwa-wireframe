import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'
import { VitePWA } from 'vite-plugin-pwa'
import { version } from './package.json'
import brand from './brand.config'
import appConfig from './app.config'
import { PLACEHOLDER_TEXT, PLACEHOLDER_ASSETS, PLACEHOLDER_THEME } from './src/branding/defaults'

/**
 * Build config. It reads the SAME brand/app config the running app does, so the
 * PWA manifest, the HTML title and the UI can never disagree about who this
 * build is for.
 *
 * Manifest values are baked at build time — a runtime brand.json can restyle
 * the app but NOT rename the installed icon. One build per brand if you need
 * per-brand install metadata.
 */
const set = (value: unknown) => value !== null && value !== undefined && value !== ''
const pick = <T,>(...candidates: (T | null | undefined)[]): T =>
  candidates.find(set) as T

// Dev/preview proxy: forwards API paths to the backend so the browser sees one
// origin and never blocks a credentialed login on CORS.
// NOT PRESENT IN PRODUCTION — see README ("Same-origin, CORS and production").
const proxyTarget = process.env.VITE_API_TARGET || appConfig.api.proxyTarget
const proxy = Object.fromEntries(
  appConfig.api.proxyPaths.map((path) => [path, { target: proxyTarget, changeOrigin: true }]),
)

const appName = pick(brand.identity.name, process.env.VITE_BRAND_NAME, PLACEHOLDER_TEXT.name)
const shortName = pick(
  brand.identity.shortName,
  process.env.VITE_BRAND_SHORT_NAME,
  PLACEHOLDER_TEXT.shortName,
)
const description = pick(brand.identity.description, PLACEHOLDER_TEXT.description)
// VITE_BRAND_PRIMARY stands in for the theme colour too, so a one-var build
// (`VITE_BRAND_NAME=… VITE_BRAND_PRIMARY=… vite build`) doesn't ship a branded
// UI with a grey install icon — the app-side resolver does the same.
const themeColor = pick(
  brand.theme.themeColor,
  process.env.VITE_BRAND_PRIMARY,
  PLACEHOLDER_THEME.themeColor,
)
const backgroundColor = pick(brand.theme.light.background, PLACEHOLDER_THEME.light.background)
const icons = brand.assets.icons

/**
 * Fail-closed on the wireframe default.
 *
 * `auth.mode: 'none'` fabricates a signed-in user and short-circuits the route
 * guard — every screen is public. That's what makes the wireframe runnable with
 * no backend, and it is exactly the setting nobody should ship by accident, so a
 * production build refuses it unless you say so out loud:
 *
 *   ALLOW_NO_AUTH=1 pnpm build      (or: pnpm build:demo)
 */
function assertAuthConfigured(command: string) {
  if (command !== 'build' || appConfig.auth.mode !== 'none') return
  if (process.env.ALLOW_NO_AUTH === '1') {
    console.warn(
      '\n⚠️  Building with auth.mode: "none" — every route is public and the app ' +
        'stubs a signed-in user. Demo/wireframe builds only.\n',
    )
    return
  }
  throw new Error(
    'Refusing to build with auth.mode: "none" (app.config.ts) — the app would ship ' +
      'with no authentication and no route guard.\n' +
      'Set auth.mode to "session" or "token", or build the wireframe deliberately ' +
      'with ALLOW_NO_AUTH=1 (pnpm build:demo).',
  )
}

export default defineConfig(({ command, mode }) => {
  assertAuthConfigured(command)
  return {
    define: {
      __APP_VERSION__: JSON.stringify(version),
    },
    build: {
      chunkSizeWarningLimit: 1000,
      minify: 'esbuild',
      sourcemap: false,
    },
    server: { host: '0.0.0.0', port: 5173, proxy },
    preview: { host: '0.0.0.0', port: 5000, proxy },
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    plugins: [
      {
        // index.html is brand-free; the placeholders are filled here so the tab
        // title and theme colour are right before any JS runs.
        name: 'brand-html',
        transformIndexHtml(html: string) {
          return html
            .replace(/%APP_TITLE%/g, appName)
            .replace(/%APP_DESCRIPTION%/g, description)
            .replace(/%THEME_COLOR%/g, themeColor)
            .replace(/%FAVICON%/g, pick(brand.assets.favicon, PLACEHOLDER_ASSETS.favicon))
            .replace(
              /%APPLE_TOUCH_ICON%/g,
              pick(icons.appleTouch180, PLACEHOLDER_ASSETS.icons.appleTouch180),
            )
        },
      },
      vue(),
      vueJsx(),
      mode === 'development' && vueDevTools(),
      appConfig.features.pwa &&
        VitePWA({
          registerType: 'autoUpdate',
          includeAssets: [
            'favicon.ico',
            pick(brand.assets.favicon, PLACEHOLDER_ASSETS.favicon),
            pick(icons.appleTouch180, PLACEHOLDER_ASSETS.icons.appleTouch180),
          ],
          manifest: {
            name: appName,
            short_name: shortName,
            description,
            theme_color: themeColor,
            background_color: backgroundColor,
            display: 'standalone',
            start_url: '/',
            scope: '/',
            icons: [
              {
                src: pick(icons.icon64, PLACEHOLDER_ASSETS.icons.icon64),
                sizes: '64x64',
                type: 'image/png',
              },
              {
                src: pick(icons.icon192, PLACEHOLDER_ASSETS.icons.icon192),
                sizes: '192x192',
                type: 'image/png',
              },
              {
                src: pick(icons.icon512, PLACEHOLDER_ASSETS.icons.icon512),
                sizes: '512x512',
                type: 'image/png',
                purpose: 'any',
              },
              {
                src: pick(icons.maskable512, PLACEHOLDER_ASSETS.icons.maskable512),
                sizes: '512x512',
                type: 'image/png',
                purpose: 'maskable',
              },
            ],
          },
          workbox: {
            // brand.json must never be served stale — a cached one would keep a
            // deployment on the previous customer's branding after a swap.
            navigateFallbackDenylist: [/^\/brand\.json$/],
            runtimeCaching: [
              {
                urlPattern: ({ url }: { url: URL }) => url.pathname === '/brand.json',
                handler: 'NetworkFirst',
                options: { cacheName: 'brand-config', expiration: { maxEntries: 1 } },
              },
              {
                urlPattern: ({ request }: { request: Request }) =>
                  request.destination === 'style' ||
                  request.destination === 'script' ||
                  request.destination === 'worker',
                handler: 'StaleWhileRevalidate',
                options: {
                  cacheName: 'static-resources',
                  expiration: { maxEntries: 50, maxAgeSeconds: 30 * 24 * 60 * 60 },
                },
              },
              {
                urlPattern: ({ request }: { request: Request }) => request.destination === 'image',
                handler: 'CacheFirst',
                options: {
                  cacheName: 'images',
                  expiration: { maxEntries: 100, maxAgeSeconds: 60 * 24 * 60 * 60 },
                },
              },
            ],
          },
          devOptions: { enabled: mode === 'development' },
        }),
    ],
  }
})
