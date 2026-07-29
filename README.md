# White-Label PWA Wireframe

A runnable skeleton for an installable, mobile-first line-of-business PWA — Vue 3 +
Vuetify + Pinia + vue-router + TanStack Query + `vite-plugin-pwa`. Every name, logo,
colour and backend detail is **unassigned and settable** rather than baked in, so one
codebase can ship under any number of identities.

Unbranded, it runs as a grey wireframe: `[App Name]` in the title bar, dashed `LOGO`
boxes, `[Feature 1..3]` launcher rows, dashed content blocks. Fill in two config files
and the same build becomes a branded app. Nothing needs renaming, and no component
knows which customer it belongs to.

```
white-label-pwa-wireframe/
├── app/
│   ├── brand.config.ts      ← identity, logos, colours   (all null by default)
│   ├── app.config.ts        ← backend, auth, navigation, feature flags
│   ├── vite.config.ts       ← reads both: PWA manifest, HTML title, dev proxy
│   ├── index.html           ← brand placeholders substituted at build time
│   ├── public/              ← generated grey placeholder icons (committed)
│   └── src/
│       ├── branding/        ← resolution + BrandLogo; the ONLY brand-aware code
│       ├── api/             ← generic HTTP client + pluggable auth adapter
│       ├── components/      ← app shell pieces, layout, wireframe blocks
│       ├── composables/     ← navigation, service-worker update prompt
│       ├── plugins/         ← Vuetify themed from the brand
│       ├── router/          ← routes generated from app.config nav
│       ├── stores/          ← auth, snackbar
│       └── views/           ← Home (launcher), Login, Placeholder, NotFound
├── scripts/generate-brand-assets.py
├── Dockerfile / Dockerfile.Prod / compose.yml
```

## Run it

```sh
cd app
npm install -g pnpm@latest-10        # if needed
pnpm install
pnpm dev                             # http://localhost:5173
```

Build and serve the production bundle:

```sh
pnpm build:demo                      # wireframe as-is (auth.mode: 'none')
pnpm preview                         # http://localhost:5000
```

`pnpm build` **refuses to run while `auth.mode` is `'none'`** — see
[Security posture](#security-posture) below. Once you've wired real auth, `pnpm build`
is the command you want; `build:demo` only exists so the unauthenticated wireframe can
still be built deliberately.

> **Low-RAM hosts:** `pnpm build` runs `vite build` alone on purpose. The checked
> variant, `pnpm build:checked`, runs `vue-tsc` **then** `vite build` sequentially.
> Never run the two in parallel on a ~4 GB machine with no swap — they can exhaust
> memory and lock the box up.

Nothing else is required: with `auth.mode: 'none'` (the default) there's no backend, no
login, and every screen is reachable.

## What to set

Everything below is `null` in a fresh clone. Set what you need and leave the rest — each
unset value falls back to a visible placeholder, never to a half-designed default.

| Where | Field | Becomes |
| --- | --- | --- |
| `brand.config.ts` | `identity.name` | App bar, login screen, browser tab, PWA manifest `name` |
| | `identity.shortName` | Home-screen label (manifest `short_name`, ≤12 chars) |
| | `identity.description` | Manifest description, `<meta description>` |
| | `identity.tagline` / `legalLine` | Login strapline, settings-drawer footer |
| | `assets.banner` / `assets.logo` | Every logo slot (via `BrandLogo`) |
| | `assets.icons.*` | Install / home-screen icons |
| | `theme.light.*` / `theme.dark.*` | Vuetify palette in both modes |
| | `theme.themeColor` | Browser chrome + manifest `theme_color` |
| | `theme.fontFamily` / `rounding` | Type stack, button/card corners |
| | `support.*` | Support entry in the settings drawer |
| `app.config.ts` | `api.baseUrl` / `prefix` | Where the app calls |
| | `api.csrf` | Double-submit CSRF cookie → header (see below) |
| | `auth.mode` | `none` \| `session` (cookies) \| `token` (bearer) |
| | `auth.endpoints` / `tenantField` | Login/logout/session paths; optional tenant or DB field |
| | `auth.tokenStorage` | `session` (default) or `local` for the bearer token |
| | `nav[]` | Routes **and** launcher rows **and** drawer entries, from one list |
| | `features.*` | Nav drawer, settings drawer, theme toggle, PWA, wireframe hints |

### Three ways to brand a build

Highest priority last:

1. **`brand.config.ts`** — edit and build. One build per customer.
2. **`VITE_BRAND_*` env vars** — one codebase, per-build overrides:
   ```sh
   VITE_BRAND_NAME="Acme Portal" VITE_BRAND_SHORT_NAME="Acme" \
   VITE_BRAND_PRIMARY="#1f6feb" pnpm build
   ```
   (`VITE_BRAND_DESCRIPTION`, `VITE_BRAND_BANNER`, `VITE_BRAND_LOGO` too.)
3. **`public/brand.json`** — **one** build, rebranded per deployment with no rebuild.
   Copy `app/public/brand.json.example` to `app/public/brand.json`; it's fetched before
   the first paint and merged over everything else.

   Limit: the PWA manifest and the pre-rendered `<title>` are baked at build time, so
   runtime branding changes the UI but not the installed app's name or icon. If those
   must differ per customer, build per customer (1 or 2).

### Logos and icons

`app/public/` ships generated grey placeholders so a fresh clone builds and installs
cleanly — a missing icon otherwise breaks the manifest. Replace them with real artwork
under the same filenames, or keep your own names and point `assets.*` at them.

```sh
python3 scripts/generate-brand-assets.py [--force]   # regenerate placeholders
```

Needed for a clean install: `favicon.ico`, `favicon.svg`, `apple-touch-icon-180x180.png`,
`pwa-64x64.png`, `pwa-192x192.png`, `pwa-512x512.png`, `maskable-icon-512x512.png`.
Keep maskable artwork inside the middle 80% — launchers crop the rest.

## Adding a real screen

1. Add an entry to `nav[]` in `app.config.ts` (path, name, label, `mdi-` icon).
2. Build the view under `src/views/`, wrapped in `PageLayout` (+ `PageHeader` for
   sub-pages).
3. In `src/router/index.ts`, point that route at the view instead of `PlaceholderView`.

It now appears in the router, the nav drawer and the home launcher at once.

Data access goes through the shared client, which unwraps `{ jsonrpc, result }` and
`{ success, data }` envelopes and turns every failure into an `ApiError` with a
human-readable message:

```ts
import api from '@/api/api'
const { data } = await api.get<Thing[]>('/things')   // → GET {baseUrl}{prefix}/things
```

## Wiring a backend

Set `api.baseUrl`, `api.prefix` and `auth.mode` in `app.config.ts` — and, for cookie
sessions, `api.csrf` (see [Security posture](#security-posture)). Only
`src/api/auth.ts` knows how sign-in works — it maps `id`/`uid`/`user_id` and
`name`/`display_name`/`username` onto the app's `User`, so most backends need only a
tweak there. `auth.tenantField` adds a database/tenant input to the login form for
backends that need one (a database or workspace name, for instance).

### Same-origin, CORS and production

Credentialed logins fail cross-origin unless the backend sends CORS headers, so the dev
setup serves everything from one origin: `api.baseUrl: ''` plus a Vite proxy that
forwards `api.proxyPaths` to `api.proxyTarget` (override with `VITE_API_TARGET`). This
applies to `pnpm dev` **and** `pnpm preview`.

> **The proxy does not exist in production.** `Dockerfile.Prod` serves the static build
> with `serve -s`, which rewrites unknown paths to `index.html` — so an empty `baseUrl`
> there sends every API call into the SPA and login breaks. In production either keep an
> absolute `baseUrl` and solve CORS on the backend, or put the app behind a reverse proxy
> that serves it and forwards the API paths on the same origin.

## Security posture

What this template does for you, and what it deliberately leaves to you. Everything
here is a decision, not an oversight — the items in **You must decide** are the ones
that will bite if skipped.

### Built in

- **The wireframe default cannot ship silently.** `auth.mode: 'none'` fabricates a
  signed-in user and short-circuits the route guard. A production build **throws**
  unless you set a real mode or pass `ALLOW_NO_AUTH=1` (`pnpm build:demo`), and while
  it's active the app bar shows a `NO AUTH` chip.
- **Brand URLs are treated as untrusted.** `brand.json` is fetched over the network and
  swapped per deployment, so every URL it supplies is scheme-checked in
  `src/branding/index.ts` before use — link targets must be `http(s)`/`mailto`/`tel`,
  asset paths must be relative or `http(s)`. A `javascript:` value bound to an `href`
  would otherwise execute on click; Vue does not sanitise `href` for you.
- **CSRF hook.** `api.csrf` copies a cookie value into a request header on
  state-changing methods only — the double-submit pattern most frameworks expect.
- **Bearer tokens default to `sessionStorage`**, so they don't outlive the tab on a
  shared device, and `logout()` sends the token with the logout call so the backend can
  actually revoke it.
- **Cookies are opt-in.** `ApiClient` defaults `withCredentials` to `false`; only the
  session-mode client turns it on.
- **A 401 clears client state**, not just redirects — otherwise the guard keeps letting
  the user back into a shell whose every request fails.
- **Backend error text is not shown verbatim in production.** Deliberate
  `{ success: false, message }` business errors are (that's their job); anything else
  becomes a canned message with the detail logged to the console, so a stray traceback
  or SQL fragment never reaches an end user. Full detail still shows in dev.
- **Logout clears the runtime image cache** (`src/utils/caches.ts`). Add any cache or
  storage key holding user data to that list as you add features.
- **`?next=` is validated** to a single-leading-slash path before redirect.

### You must decide

- **CSRF is off by default** (`api.csrf: { cookieName: null, headerName: null }`)
  because the right value depends on your backend. **If you use `auth.mode: 'session'`,
  turn it on** — cookie auth without it means any origin can make a signed-in user's
  browser perform state-changing requests, and `SameSite` on the session cookie is the
  browser's mitigation, not your application's control. Wire it to your framework's
  convention (`XSRF-TOKEN` → `X-XSRF-TOKEN` for Laravel/Angular-style, `csrftoken` →
  `X-CSRFToken` for Django), or have the backend verify `Origin` on every mutating
  route.
- **Security headers.** `serve -s` sends none. CSP, HSTS, `X-Content-Type-Options` and
  frame-ancestors belong on the reverse proxy in front of the production container. A
  strict CSP needs `style-src 'unsafe-inline'` or a nonce because Vuetify emits inline
  styles.
- **Transport.** Login posts credentials to `api.baseUrl`; serve over HTTPS.
- **Nothing secret in the bundle.** Anything `VITE_`-prefixed, anything in
  `brand.config.ts` / `app.config.ts`, and all of `brand.json` are shipped to the
  browser and world-readable. `brand.json` in particular is fetched by every visitor.
- **The dev server binds `0.0.0.0`** (needed for Docker), which exposes it *and its
  backend proxy* to the local network. Fine in a container, worth knowing on a laptop
  on untrusted wifi.

## PWA behaviour

- **Manifest** generated from the brand — name, short name, description, theme and
  background colour, icons (including a maskable one), `display: standalone`.
- **Service worker**: `registerType: 'autoUpdate'`. New builds install in the background;
  `PwaUpdatePrompt` tells the open tab and offers a reload, so nobody sits on a stale
  bundle after a deploy.
- **Caching**: hashed JS/CSS stale-while-revalidate, images cache-first, and
  `brand.json` network-first — a cached one would otherwise keep a deployment on the
  previous customer's branding after a swap. The image cache is dropped on logout
  (`src/utils/caches.ts`); the app-shell precache is kept, being identical for
  every user.
- **Mobile chrome**: `viewport-fit=cover` for notched screens,
  `interactive-widget=resizes-content` so the on-screen keyboard shrinks the viewport
  instead of scrolling the page.

> After changing branding, backend or proxy settings, **hard-refresh** (or clear site
> data). This is a PWA — an old service worker will happily serve the previous bundle.

## Docker

```sh
docker compose up --build          # dev server on http://localhost:5173
```

`Dockerfile.Prod` builds the static bundle and serves it with `serve` on port 5000; it
accepts `VITE_BRAND_*` build args for per-customer images.

## Conventions worth keeping

- **Components never read `brand.config.ts`.** They import `brand` from `@/branding`,
  which is resolved, reactive and always populated.
- **Logos render through `BrandLogo`** — one component decides image-vs-placeholder.
- **Status colours aren't brand colours.** Error/success/warning stay fixed across
  themes; only `primary`/`secondary`/`accent`/surfaces move.
- **`WireframeBlock` marks unbuilt regions.** When the last one is gone, delete the
  component — and turn off `features.wireframeHints` once the brand is set.
