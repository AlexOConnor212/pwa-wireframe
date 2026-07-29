import { defineStore } from 'pinia'
import { ref } from 'vue'
import appConfig from '../../app.config'
import { getSession, clearToken } from '@/api/auth'
import { clearUserCaches } from '@/utils/caches'

export interface User {
  id: number | string
  name: string
  email?: string | null
}

/**
 * Session state, backend-agnostic.
 *
 * With `auth.mode: 'none'` (the wireframe default) the app is always
 * "authenticated" as a stub user, so every screen is reachable without a
 * backend. Switch to 'session' or 'token' in app.config.ts and the real
 * endpoints take over — no component changes.
 */
export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isAuthed = ref(false)
  const initializing = ref(true)

  const isAuthenticated = () => isAuthed.value

  function login(userData: { user: User }) {
    user.value = userData.user
    isAuthed.value = true
  }

  /**
   * Drop every trace of the session held client-side. Anything you add that
   * persists user data (localStorage keys, IndexedDB, extra caches) must be
   * cleared here too — on a shared device the next user starts from this state.
   */
  function logout() {
    user.value = null
    isAuthed.value = false
    clearToken()
    void clearUserCaches()
  }

  /** Resolve the current session before the first route is matched. */
  async function initialize() {
    if (appConfig.auth.mode === 'none') {
      user.value = { id: 0, name: '[Signed-in user]' }
      isAuthed.value = true
      initializing.value = false
      return
    }

    try {
      const session = await getSession()
      if (session) {
        user.value = session
        isAuthed.value = true
      } else {
        logout()
      }
    } catch {
      // Backend unreachable at boot — treat as signed out rather than blocking
      // the app; the login screen surfaces the real error on submit.
      logout()
    } finally {
      initializing.value = false
    }
  }

  return { user, isAuthed, initializing, isAuthenticated, login, logout, initialize }
})
