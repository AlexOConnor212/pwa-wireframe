/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />
/// <reference types="vite-plugin-pwa/vue" />

/** Injected by vite.config.ts from package.json — shown in the settings drawer. */
declare const __APP_VERSION__: string

/** Build-time brand overrides. Everything is optional; unset falls back to brand.config.ts. */
interface ImportMetaEnv {
  readonly VITE_BRAND_NAME?: string
  readonly VITE_BRAND_SHORT_NAME?: string
  readonly VITE_BRAND_DESCRIPTION?: string
  readonly VITE_BRAND_PRIMARY?: string
  readonly VITE_BRAND_BANNER?: string
  readonly VITE_BRAND_LOGO?: string
  /** Backend the dev/preview proxy forwards to. */
  readonly VITE_API_TARGET?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
