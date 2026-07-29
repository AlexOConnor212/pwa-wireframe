/**
 * BRAND CONFIG — the white-label surface.
 *
 * Everything in this file is UNASSIGNED by default (`null`). The app runs fine
 * with all of it unset: it renders neutral wireframe placeholders instead
 * ("[App Name]", dashed LOGO boxes, a grey palette). Fill a value in and that
 * placeholder is replaced everywhere — app bar, login screen, browser tab,
 * PWA install prompt, home-screen icon, theme colours.
 *
 * This file is read at BUILD time by both `vite.config.ts` (HTML title + PWA
 * manifest) and the app itself, so keep it free of Vue/browser imports.
 *
 * Three ways to set a value, highest priority last:
 *   1. this file                       — one build per customer
 *   2. VITE_BRAND_* env vars           — one codebase, per-build overrides (see below)
 *   3. public/brand.json               — ONE build, swapped per deployment at runtime
 *                                        (see public/brand.json.example)
 * Runtime (3) cannot change the PWA manifest or the pre-rendered HTML title —
 * those are baked at build time. Everything else it can.
 */

/** A value nobody has assigned yet. The app substitutes a visible placeholder. */
export type Unassigned = null

export interface BrandConfig {
  identity: {
    /** Full product name: app bar, login screen, PWA manifest `name`. */
    name: string | Unassigned
    /** ≤12 chars — home-screen label, PWA manifest `short_name`. */
    shortName: string | Unassigned
    /** One line, used in the manifest and the app-store style description. */
    description: string | Unassigned
    /** Optional strapline under the logo on the login screen. */
    tagline: string | Unassigned
    /** Shown in the settings drawer footer, e.g. "© 2026 Example Ltd". */
    legalLine: string | Unassigned
  }

  /**
   * Asset paths, served from `public/`. The committed files are grey
   * placeholders — overwrite them, or point these at your own filenames.
   * Regenerate placeholders any time with `scripts/generate-brand-assets.py`.
   */
  assets: {
    /** Wide lockup for the app bar and login screen (SVG or PNG). */
    banner: string | Unassigned
    /** Square mark, used where space is tight. */
    logo: string | Unassigned
    /** Browser tab icon. */
    favicon: string | Unassigned
    /** PWA install / home-screen icons. All four are required for a clean install. */
    icons: {
      icon64: string | Unassigned
      icon192: string | Unassigned
      icon512: string | Unassigned
      maskable512: string | Unassigned
      appleTouch180: string | Unassigned
    }
  }

  /**
   * Theme. Any colour left null falls back to the neutral wireframe grey in
   * `src/branding/defaults.ts`, so an unbranded build reads as a wireframe on
   * purpose rather than as a half-finished design.
   */
  theme: {
    /** 'light' | 'dark' | 'system' */
    defaultMode: 'light' | 'dark' | 'system' | Unassigned
    /** Browser/OS chrome colour (also the manifest `theme_color`). */
    themeColor: string | Unassigned
    light: {
      primary: string | Unassigned
      secondary: string | Unassigned
      accent: string | Unassigned
      background: string | Unassigned
      surface: string | Unassigned
    }
    dark: {
      primary: string | Unassigned
      secondary: string | Unassigned
      accent: string | Unassigned
      background: string | Unassigned
      surface: string | Unassigned
    }
    /** CSS font stack. Null → the system stack in assets/base.css. */
    fontFamily: string | Unassigned
    /** Corner rounding for buttons/cards: 0 | 'sm' | 'md' | 'lg' | 'xl'. */
    rounding: string | Unassigned
  }

  /** Optional support/contact details surfaced in the settings drawer. */
  support: {
    label: string | Unassigned
    email: string | Unassigned
    url: string | Unassigned
  }
}

const brand: BrandConfig = {
  identity: {
    name: null,
    shortName: null,
    description: null,
    tagline: null,
    legalLine: null,
  },

  assets: {
    banner: null,
    logo: null,
    favicon: null,
    icons: {
      icon64: null,
      icon192: null,
      icon512: null,
      maskable512: null,
      appleTouch180: null,
    },
  },

  theme: {
    defaultMode: null,
    themeColor: null,
    light: { primary: null, secondary: null, accent: null, background: null, surface: null },
    dark: { primary: null, secondary: null, accent: null, background: null, surface: null },
    fontFamily: null,
    rounding: null,
  },

  support: {
    label: null,
    email: null,
    url: null,
  },
}

export default brand
