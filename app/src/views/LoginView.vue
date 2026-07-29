<script setup lang="ts">
/**
 * Sign-in. Renders whatever the configured auth mode needs: the tenant field
 * only appears when `auth.tenantField` is set, and with mode 'none' the screen
 * is never reached (the router guard passes everything through).
 */
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { brand } from '@/branding'
import appConfig from '../../app.config'
import BrandLogo from '@/branding/BrandLogo.vue'
import PageLayout from '@/components/layout/PageLayout.vue'
import LoadingSpinner from '@/components/generic/LoadingSpinner.vue'
import { login } from '@/api/auth'
import { useAuthStore } from '@/stores/AuthStore'
import { useSnackbarStore } from '@/stores/SnackbarStore'

const auth = useAuthStore()
const snackbar = useSnackbarStore()
const router = useRouter()
const route = useRoute()

/**
 * `?next=` comes from the URL, so treat it as untrusted: accept only a single
 * leading slash. `//evil.example` is protocol-relative and would otherwise be a
 * redirect target handed to us by whoever wrote the link.
 */
function safeNext(value: unknown): string {
  return typeof value === 'string' && /^\/(?!\/)/.test(value) ? value : '/'
}

const username = ref('')
const password = ref('')
const tenant = ref(appConfig.auth.tenantValue ?? '')
const loading = ref(false)

async function submit() {
  loading.value = true
  try {
    const user = await login(username.value, password.value, tenant.value)
    auth.login({ user })
    router.push(safeNext(route.query.next))
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Sign-in failed'
    // Don't leak which half of the credentials was wrong.
    snackbar.showError(/denied|credential|password/i.test(message) ? 'Incorrect username or password' : message)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <PageLayout scrollable>
    <div class="login">
      <BrandLogo variant="banner" height="72px" class="mb-2" />
      <div class="text-center mb-8">
        <div class="text-h6 font-weight-medium">{{ brand.name }}</div>
        <div v-if="brand.tagline" class="text-caption text-medium-emphasis">{{ brand.tagline }}</div>
      </div>

      <v-form @submit.prevent="submit">
        <v-text-field
          v-if="appConfig.auth.tenantField"
          v-model="tenant"
          :label="appConfig.auth.tenantField"
          autocomplete="organization"
        />
        <v-text-field v-model="username" label="Username" autocomplete="username" required />
        <v-text-field
          v-model="password"
          label="Password"
          type="password"
          autocomplete="current-password"
          required
        />
        <v-btn class="mt-2" type="submit" variant="flat" block :disabled="loading">
          <template v-if="!loading">Sign in</template>
          <LoadingSpinner v-else />
        </v-btn>
      </v-form>

      <div v-if="brand.legalLine" class="text-caption text-medium-emphasis text-center mt-8">
        {{ brand.legalLine }}
      </div>
    </div>
  </PageLayout>
</template>

<style scoped>
.login {
  width: 100%;
  max-width: 380px;
  margin: 12vh auto 0;
}
</style>
