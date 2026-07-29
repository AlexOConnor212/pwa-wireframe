/**
 * Brand resolution.
 *
 * Merges, in ascending priority:
 *   1. brand.config.ts          (build time, committed)
 *   2. VITE_BRAND_* env vars    (build time, per-build override)
 *   3. public/brand.json        (runtime, per-deployment — optional)
 * ...over the wireframe placeholders in ./defaults.
 *
 * `brand` is reactive, so a runtime brand.json applied before mount (see
 * main.ts) — or hot-swapped later — updates every component that reads it.
 */
import { reactive, computed } from 'vue'
import rawBrand from '../../brand.config'
import { PLACEHOLDER_TEXT, PLACEHOLDER_ASSETS, PLACEHOLDER_THEME } from './defaults'

/** A brand value counts as unassigned when it's null, undefined or blank. */
export function isSet(value: unknown): boolean {
  return value !== null && value !== undefined && value !== ''
}

/**
 * Brand values can arrive from `public/brand.json` — a file swapped per
 * deployment, fetched over the network, and outside the codebase's review. Treat
 * every URL in it as untrusted input: a `javascript:` value bound to an `href`
 * executes on click, so URLs are scheme-checked here, at the boundary, and any
 * consumer of `brand` gets something already safe.
 */
const LINK_SCHEMES = ['http:', 'https:', 'mailto:', 'tel:']
const ASSET_SCHEMES = ['http:', 'https:']

function safeUrl(value: unknown, allowed: string[]): string | null {
  if (typeof value !== 'string' || value === '') return null
  // Relative paths ('/logo.svg', './x.png') carry no scheme and stay same-origin.
  if (/^\.{0,2}\//.test(value) && !value.startsWith('//')) return value
  try {
    const parsed = new URL(value, 'https://placeholder.invalid')
    if (allowed.includes(parsed.protocol)) return value
  } catch {
    // Unparseable — fall through to the rejection below.
  }
  console.warn(`[branding] ignored URL with disallowed scheme: ${String(value).slice(0, 40)}`)
  return null
}

/** First assigned value wins; falls through to the placeholder. */
function pick<T>(...candidates: (T | null | undefined)[]): T | null {
  for (const candidate of candidates) {
    if (isSet(candidate)) return candidate as T
  }
  return null
}

/** Build-time env overrides — one codebase, many builds. */
const envOverrides = {
  name: import.meta.env.VITE_BRAND_NAME,
  shortName: import.meta.env.VITE_BRAND_SHORT_NAME,
  description: import.meta.env.VITE_BRAND_DESCRIPTION,
  primary: import.meta.env.VITE_BRAND_PRIMARY,
  banner: import.meta.env.VITE_BRAND_BANNER,
  logo: import.meta.env.VITE_BRAND_LOGO,
}

export interface ResolvedBrand {
  name: string
  shortName: string
  description: string
  tagline: string | null
  legalLine: string | null
  banner: string
  logo: string
  favicon: string
  icons: Record<string, string>
  theme: {
    defaultMode: 'light' | 'dark' | 'system'
    themeColor: string
    fontFamily: string
    rounding: string
    light: Record<string, string>
    dark: Record<string, string>
  }
  support: { label: string | null; email: string | null; url: string | null }
  /** True while nothing in brand.config.ts identity/assets has been assigned. */
  isUnbranded: boolean
}

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] }

/** Asset URLs end up in `<img src>`; keep them relative or plain http(s). */
function safeAsset(value: unknown, fallback: string): string {
  return safeUrl(value, ASSET_SCHEMES) ?? fallback
}

function resolve(overrides: DeepPartial<typeof rawBrand> = {}): ResolvedBrand {
  const identity = { ...rawBrand.identity, ...(overrides.identity ?? {}) }
  const assets = { ...rawBrand.assets, ...(overrides.assets ?? {}) }
  const icons = { ...rawBrand.assets.icons, ...((overrides.assets?.icons as object) ?? {}) }
  const theme = { ...rawBrand.theme, ...(overrides.theme ?? {}) }
  const light = { ...rawBrand.theme.light, ...((overrides.theme?.light as object) ?? {}) }
  const dark = { ...rawBrand.theme.dark, ...((overrides.theme?.dark as object) ?? {}) }
  const support = { ...rawBrand.support, ...(overrides.support ?? {}) }

  const assignedIdentity = [identity.name, identity.shortName].some(isSet) || isSet(envOverrides.name)
  const assignedAssets = [assets.banner, assets.logo].some(isSet) || isSet(envOverrides.banner)

  return {
    name: pick(identity.name, envOverrides.name, PLACEHOLDER_TEXT.name)!,
    shortName: pick(identity.shortName, envOverrides.shortName, PLACEHOLDER_TEXT.shortName)!,
    description: pick(
      identity.description,
      envOverrides.description,
      PLACEHOLDER_TEXT.description,
    )!,
    tagline: pick(identity.tagline, PLACEHOLDER_TEXT.tagline),
    legalLine: pick(identity.legalLine, PLACEHOLDER_TEXT.legalLine),

    banner: safeAsset(pick(assets.banner, envOverrides.banner), PLACEHOLDER_ASSETS.banner),
    logo: safeAsset(pick(assets.logo, envOverrides.logo), PLACEHOLDER_ASSETS.logo),
    favicon: safeAsset(assets.favicon, PLACEHOLDER_ASSETS.favicon),
    icons: {
      icon64: safeAsset(icons.icon64, PLACEHOLDER_ASSETS.icons.icon64),
      icon192: safeAsset(icons.icon192, PLACEHOLDER_ASSETS.icons.icon192),
      icon512: safeAsset(icons.icon512, PLACEHOLDER_ASSETS.icons.icon512),
      maskable512: safeAsset(icons.maskable512, PLACEHOLDER_ASSETS.icons.maskable512),
      appleTouch180: safeAsset(icons.appleTouch180, PLACEHOLDER_ASSETS.icons.appleTouch180),
    },

    theme: {
      defaultMode: pick(theme.defaultMode, PLACEHOLDER_THEME.defaultMode)!,
      themeColor: pick(theme.themeColor, envOverrides.primary, PLACEHOLDER_THEME.themeColor)!,
      fontFamily: pick(theme.fontFamily, PLACEHOLDER_THEME.fontFamily)!,
      rounding: pick(theme.rounding, PLACEHOLDER_THEME.rounding)!,
      light: {
        primary: pick(light.primary, envOverrides.primary, PLACEHOLDER_THEME.light.primary)!,
        secondary: pick(light.secondary, PLACEHOLDER_THEME.light.secondary)!,
        accent: pick(light.accent, PLACEHOLDER_THEME.light.accent)!,
        background: pick(light.background, PLACEHOLDER_THEME.light.background)!,
        surface: pick(light.surface, PLACEHOLDER_THEME.light.surface)!,
      },
      dark: {
        primary: pick(dark.primary, envOverrides.primary, PLACEHOLDER_THEME.dark.primary)!,
        secondary: pick(dark.secondary, PLACEHOLDER_THEME.dark.secondary)!,
        accent: pick(dark.accent, PLACEHOLDER_THEME.dark.accent)!,
        background: pick(dark.background, PLACEHOLDER_THEME.dark.background)!,
        surface: pick(dark.surface, PLACEHOLDER_THEME.dark.surface)!,
      },
    },

    support: {
      label: pick(support.label, null),
      // Rendered as `mailto:` — reject anything that isn't a plain address.
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(support.email ?? ''))
        ? (support.email as string)
        : null,
      url: safeUrl(support.url, LINK_SCHEMES),
    },

    isUnbranded: !assignedIdentity && !assignedAssets,
  }
}

/** The live brand. Read this from components; never import brand.config directly. */
export const brand = reactive<ResolvedBrand>(resolve())

/** True when a given asset is still the generated grey placeholder. */
export const usingPlaceholderAssets = computed(
  () => !isSet(rawBrand.assets.banner) && !isSet(envOverrides.banner),
)

/**
 * Optional runtime branding: drop a `brand.json` next to index.html and one
 * build serves any number of customers. Await this before mounting so the
 * first paint is already branded. Missing file = keep build-time values.
 * (Cannot change the PWA manifest or the HTML <title> — those are baked in.)
 */
export async function loadRuntimeBrand(url = '/brand.json'): Promise<void> {
  try {
    const response = await fetch(url, { cache: 'no-cache' })
    if (!response.ok) return
    // SPA hosts rewrite unknown paths to index.html and answer 200 — so a
    // missing brand.json arrives as HTML. Check the type, don't trust the code.
    if (!String(response.headers.get('content-type')).includes('json')) return
    const overrides = await response.json()
    Object.assign(brand, resolve(overrides))
  } catch {
    // No brand.json (or unparseable) — build-time config stands. Not an error.
  }
}

export default brand
