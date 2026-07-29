/**
 * Service-worker lifecycle.
 *
 * `registerType: 'autoUpdate'` (vite.config.ts) installs new builds silently,
 * but the running tab keeps the old bundle until it reloads — so surface a
 * prompt instead of leaving users on a stale app after a deploy.
 *
 * Falls back to inert refs when no service worker is registered (dev without
 * `devOptions`, unsupported browser, or features.pwa off), so callers need no
 * extra guards.
 */
import { ref } from 'vue'
import type { Ref } from 'vue'
import { useRegisterSW } from 'virtual:pwa-register/vue'

export interface PwaUpdate {
  /** Assets are cached — the app now works offline. */
  offlineReady: Ref<boolean>
  /** A newer build is waiting; call `updateServiceWorker(true)` to apply it. */
  needRefresh: Ref<boolean>
  updateServiceWorker: (reloadPage?: boolean) => Promise<void>
  /** Dismiss both prompts. */
  close: () => void
}

export function usePwaUpdate(): PwaUpdate {
  try {
    const { offlineReady, needRefresh, updateServiceWorker } = useRegisterSW({ immediate: true })
    return {
      offlineReady,
      needRefresh,
      updateServiceWorker,
      close: () => {
        offlineReady.value = false
        needRefresh.value = false
      },
    }
  } catch {
    return {
      offlineReady: ref(false),
      needRefresh: ref(false),
      updateServiceWorker: async () => {},
      close: () => {},
    }
  }
}
