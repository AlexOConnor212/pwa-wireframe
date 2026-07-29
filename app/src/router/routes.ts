/**
 * Route table, generated from `nav` in app.config.ts — one config entry gives
 * you a route, a launcher tile and a drawer item. Replace `PlaceholderView`
 * with the real component as each screen gets built.
 *
 * Kept apart from `index.ts` so it can be imported without constructing a
 * router (which needs `window`) — useful in tests and SSR checks.
 */
import type { RouteRecordRaw } from 'vue-router'
import appConfig from '../../app.config'
import HomeView from '@/views/HomeView.vue'
import LoginView from '@/views/LoginView.vue'
import PlaceholderView from '@/views/PlaceholderView.vue'
import NotFoundView from '@/views/NotFoundView.vue'

const featureRoutes: RouteRecordRaw[] = appConfig.nav
  .filter((item) => item.enabled)
  .map((item) => ({
    path: item.path,
    name: item.name,
    // Swap for `() => import('@/views/YourView.vue')` once the screen exists.
    component: PlaceholderView,
    meta: { requiresAuth: item.requiresAuth, navName: item.name },
  }))

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: HomeView, meta: { requiresAuth: true } },
  { path: '/login', name: 'login', component: LoginView, meta: { requiresAuth: false } },
  ...featureRoutes,
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
    meta: { requiresAuth: false },
  },
]

export default routes
