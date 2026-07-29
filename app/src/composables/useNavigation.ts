/**
 * Navigation, resolved from app.config.ts.
 *
 * Unlabelled entries get a numbered placeholder ("[Feature 1]") rather than
 * disappearing — an unconfigured build still shows its shape.
 */
import { computed } from 'vue'
import appConfig from '../../app.config'
import type { NavItem } from '../../app.config'
import { PLACEHOLDER_TEXT } from '@/branding/defaults'

export interface ResolvedNavItem extends NavItem {
  label: string
  icon: string
  /** True while this entry is still an unnamed placeholder. */
  unassigned: boolean
}

export function useNavigation() {
  const items = computed<ResolvedNavItem[]>(() =>
    appConfig.nav
      .filter((item) => item.enabled)
      .map((item, index) => ({
        ...item,
        label: item.label ?? `${PLACEHOLDER_TEXT.navLabel} ${index + 1}`,
        icon: item.icon ?? 'mdi-square-rounded-outline',
        unassigned: item.label === null,
      })),
  )

  const hasItems = computed(() => items.value.length > 0)

  return { items, hasItems }
}
