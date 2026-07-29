/**
 * The app router: the route table from ./routes plus the auth guard.
 */
import { createRouter, createWebHistory } from 'vue-router'
import appConfig from '../../app.config'
import { useAuthStore } from '@/stores/AuthStore'
import { routes } from './routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach((to) => {
  if (appConfig.auth.mode === 'none') return true
  if (to.meta.requiresAuth === false) return true

  const auth = useAuthStore()
  if (auth.isAuthenticated()) return true

  // Remember where they were headed so login can return them there.
  return { path: '/login', replace: true, query: to.fullPath === '/' ? {} : { next: to.fullPath } }
})

export { routes }
export default router
