/**
 * Vuetify, themed from the resolved brand.
 *
 * Built AFTER `loadRuntimeBrand()` (see main.ts) so a runtime brand.json can
 * still decide the palette. Status colours stay fixed — red means error in
 * every brand.
 */
import { createVuetify } from 'vuetify'
import 'vuetify/styles'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { aliases, mdi } from 'vuetify/iconsets/mdi'
import { brand } from '@/branding'
import { STATUS_COLORS } from '@/branding/defaults'

export const LIGHT_THEME = 'appLight'
export const DARK_THEME = 'appDark'

function prefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
}

function initialTheme(): string {
  const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('app_theme') : null
  if (stored === LIGHT_THEME || stored === DARK_THEME) return stored
  if (brand.theme.defaultMode === 'dark') return DARK_THEME
  if (brand.theme.defaultMode === 'system') return prefersDark() ? DARK_THEME : LIGHT_THEME
  return LIGHT_THEME
}

export function createAppVuetify() {
  const light = {
    dark: false,
    colors: {
      ...STATUS_COLORS,
      primary: brand.theme.light.primary,
      secondary: brand.theme.light.secondary,
      accent: brand.theme.light.accent,
      background: brand.theme.light.background,
      surface: brand.theme.light.surface,
      'surface-variant': brand.theme.light.accent,
      // Vuetify's default on-surface-variant (#EEEEEE) assumes Material's dark
      // grey surface-variant; on a light one it's unreadable.
      'on-surface-variant': '#000000',
    },
  }

  const dark = {
    dark: true,
    colors: {
      ...STATUS_COLORS,
      primary: brand.theme.dark.primary,
      secondary: brand.theme.dark.secondary,
      accent: brand.theme.dark.accent,
      background: brand.theme.dark.background,
      surface: brand.theme.dark.surface,
      'surface-variant': brand.theme.dark.accent,
    },
  }

  return createVuetify({
    components,
    directives,
    theme: {
      defaultTheme: initialTheme(),
      themes: { [LIGHT_THEME]: light, [DARK_THEME]: dark },
    },
    // Component defaults — the app's "shape" language. Rounding comes from the
    // brand so a customer can go from pill buttons to square ones in one line.
    defaults: {
      VBtn: { rounded: brand.theme.rounding, variant: 'tonal', color: 'primary', height: 48 },
      VCard: { variant: 'outlined', rounded: brand.theme.rounding },
      VTextField: { density: 'comfortable', variant: 'outlined', color: 'primary' },
      VSelect: { density: 'comfortable', variant: 'outlined', color: 'primary' },
      VChip: { size: 'small', variant: 'tonal' },
      VAlert: { variant: 'tonal', density: 'compact' },
      VTabs: { color: 'primary' },
      VDataTable: { density: 'compact', hover: true },
    },
    icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
  })
}
