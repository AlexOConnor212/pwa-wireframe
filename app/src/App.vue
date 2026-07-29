<script setup lang="ts">
/**
 * App shell — the frame every screen sits in.
 *
 * Nothing here is brand-specific: the logo comes from BrandLogo, names from
 * `brand`, entries from `useNavigation()`. Set brand.config.ts / app.config.ts
 * and this shell rebrands itself.
 */
import { ref, computed } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { useTheme } from 'vuetify'
import { brand } from '@/branding'
import BrandLogo from '@/branding/BrandLogo.vue'
import appConfig from '../app.config'
import { useNavigation } from '@/composables/useNavigation'
import { useAuthStore } from '@/stores/AuthStore'
import { logout } from '@/api/auth'
import { LIGHT_THEME, DARK_THEME } from '@/plugins/vuetify'
import GlobalSnackbar from '@/components/snackbar/GlobalSnackbar.vue'
import PwaUpdatePrompt from '@/components/pwa/PwaUpdatePrompt.vue'

const version = __APP_VERSION__
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const theme = useTheme()
const { items: navItems } = useNavigation()

const navDrawerOpen = ref(false)
const settingsDrawerOpen = ref(false)

/** The login screen renders standalone — no app bar, no drawers. */
const isBare = computed(() => route.path === '/login')
const isDark = computed(() => theme.global.current.value.dark)

function toggleTheme() {
  const next = isDark.value ? LIGHT_THEME : DARK_THEME
  theme.change(next)
  try {
    localStorage.setItem('app_theme', next)
  } catch {
    // Storage unavailable — the choice just won't persist across reloads.
  }
}

function handleLogout() {
  logout().finally(() => {
    auth.logout()
    settingsDrawerOpen.value = false
    router.push('/login')
  })
}
</script>

<template>
  <v-app>
    <!-- Navigation drawer (left) -->
    <v-navigation-drawer
      v-if="!isBare && appConfig.features.navDrawer"
      v-model="navDrawerOpen"
      location="left"
      temporary
      width="300"
    >
      <div class="pa-4">
        <BrandLogo variant="banner" height="48px" quiet />
      </div>
      <v-divider />
      <v-list nav density="comfortable">
        <v-list-item
          v-for="item in navItems"
          :key="item.name"
          :prepend-icon="item.icon"
          :title="item.label"
          :active="route.name === item.name"
          @click="router.push(item.path), (navDrawerOpen = false)"
        />
      </v-list>
    </v-navigation-drawer>

    <!-- Settings drawer (right) -->
    <v-navigation-drawer
      v-if="!isBare && appConfig.features.settingsDrawer"
      v-model="settingsDrawerOpen"
      location="right"
      temporary
    >
      <div class="d-flex flex-column h-100">
        <div class="d-flex pa-4 align-center">
          <v-icon size="40" icon="mdi-account-circle" color="primary" />
          <h3 class="font-weight-bold ml-3 text-body-1">
            {{ auth.user?.name ?? '[User]' }}
          </h3>
        </div>
        <v-divider />

        <v-list density="comfortable">
          <v-list-item
            v-if="appConfig.features.themeToggle"
            :prepend-icon="isDark ? 'mdi-weather-night' : 'mdi-weather-sunny'"
            :title="isDark ? 'Dark theme' : 'Light theme'"
            @click="toggleTheme"
          />
          <v-list-item
            v-if="brand.support.email || brand.support.url"
            prepend-icon="mdi-lifebuoy"
            :title="brand.support.label ?? 'Support'"
            :href="brand.support.url ?? `mailto:${brand.support.email}`"
            target="_blank"
            rel="noopener noreferrer"
          />
        </v-list>

        <div class="mt-auto pa-4">
          <v-btn v-if="appConfig.auth.mode !== 'none'" block class="mb-3" @click="handleLogout">
            Sign out
          </v-btn>
          <div class="text-caption text-medium-emphasis text-right">{{ brand.name }}</div>
          <div class="text-caption text-medium-emphasis text-right">Version {{ version }}</div>
          <div v-if="brand.legalLine" class="text-caption text-medium-emphasis text-right">
            {{ brand.legalLine }}
          </div>
        </div>
      </div>
    </v-navigation-drawer>

    <!-- App bar -->
    <v-app-bar v-if="!isBare" flat border="b">
      <template #prepend>
        <v-app-bar-nav-icon
          v-if="appConfig.features.navDrawer"
          color="primary"
          @click.stop="navDrawerOpen = !navDrawerOpen"
        />
      </template>

      <BrandLogo variant="banner" height="44px" quiet class="app-bar__brand" />

      <!-- auth.mode 'none' stubs a signed-in user and disables the route guard.
           Correct for a wireframe, catastrophic if shipped — so it is impossible
           to miss on screen, and `vite build` refuses it without an explicit
           ALLOW_NO_AUTH=1 (see vite.config.ts). -->
      <v-chip v-if="appConfig.auth.mode === 'none'" color="warning" size="small" class="mr-2">
        NO AUTH
      </v-chip>

      <template #append>
        <v-btn
          v-if="appConfig.features.settingsDrawer"
          icon="mdi-dots-vertical"
          variant="text"
          color="primary"
          @click.stop="settingsDrawerOpen = !settingsDrawerOpen"
        />
      </template>
    </v-app-bar>

    <v-main>
      <!-- Removed once brand.config.ts is filled in; toggle with
           features.wireframeHints in app.config.ts. -->
      <v-alert
        v-if="brand.isUnbranded && appConfig.features.wireframeHints"
        type="info"
        variant="tonal"
        density="compact"
        class="ma-3 mb-0 text-caption"
        icon="mdi-palette-outline"
      >
        Unbranded build — names, logos and colours are placeholders. Set them in
        <code>brand.config.ts</code>.
      </v-alert>

      <RouterView />
    </v-main>

    <GlobalSnackbar />
    <PwaUpdatePrompt v-if="appConfig.features.pwa" />
  </v-app>
</template>

<style scoped>
/* Keep the lockup centred and away from the two icon buttons. */
.app-bar__brand {
  max-width: 220px;
  margin-inline: auto;
}
</style>
