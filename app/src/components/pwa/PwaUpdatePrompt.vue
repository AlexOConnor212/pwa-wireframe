<script setup lang="ts">
/**
 * "New version available" / "Ready to work offline" prompts.
 * Wording is brand-neutral — it uses the resolved app name, whatever that is.
 */
import { brand } from '@/branding'
import { usePwaUpdate } from '@/composables/usePwaUpdate'

const { offlineReady, needRefresh, updateServiceWorker, close } = usePwaUpdate()
</script>

<template>
  <v-snackbar
    :model-value="needRefresh || offlineReady"
    :timeout="needRefresh ? -1 : 4000"
    location="bottom"
    @update:model-value="(open: boolean) => { if (!open) close() }"
  >
    <template v-if="needRefresh">
      A new version of {{ brand.name }} is available.
    </template>
    <template v-else> {{ brand.name }} is ready to work offline. </template>

    <template #actions>
      <v-btn v-if="needRefresh" variant="text" @click="updateServiceWorker(true)">Reload</v-btn>
      <v-btn variant="text" @click="close">Dismiss</v-btn>
    </template>
  </v-snackbar>
</template>
