/**
 * Boot order matters here:
 *   1. runtime brand  — so the first paint is already branded and Vuetify's
 *                       themes are built from the right palette
 *   2. auth session   — so the router's first guard run knows who's signed in
 *   3. mount
 */
import './assets/main.css'
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import App from './App.vue'
import router from './router'
import { brand, loadRuntimeBrand } from '@/branding'
import { createAppVuetify } from '@/plugins/vuetify'
import { useAuthStore } from '@/stores/AuthStore'
import { useSnackbarStore } from '@/stores/SnackbarStore'

await loadRuntimeBrand()

const app = createApp(App)
app.use(createPinia())

// Brand-driven bits the build-time HTML couldn't know (runtime brand.json).
document.title = brand.name
document
  .querySelector('meta[name="theme-color"]')
  ?.setAttribute('content', brand.theme.themeColor)
document.documentElement.style.setProperty('--app-font-family', brand.theme.fontFamily)

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0,
      gcTime: 5 * 60 * 1000,
      // Business errors won't fix themselves on retry; transport errors might.
      retry: (failureCount, error) =>
        error instanceof Error && 'errorCode' in error ? false : failureCount < 1,
      refetchOnWindowFocus: true,
    },
    mutations: {
      onError: (error) => {
        const message = error instanceof Error ? error.message : 'An unexpected error occurred'
        useSnackbarStore().showError(message)
      },
    },
  },
})

const auth = useAuthStore()
await auth.initialize()

app.use(router)
app.use(createAppVuetify())
app.use(VueQueryPlugin, { queryClient })
app.mount('#app')
