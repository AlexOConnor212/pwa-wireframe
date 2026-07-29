<script setup lang="ts">
import { useSnackbarStore } from '@/stores/SnackbarStore'

const store = useSnackbarStore()
</script>

<template>
  <v-snackbar
    :model-value="store.visible"
    :color="store.getColor()"
    :timeout="store.timeout"
    location="top right"
    timer
    @update:model-value="(open: boolean) => { if (!open) store.hide() }"
  >
    {{ store.text }}
    <template #actions>
      <v-btn variant="text" @click="store.hide">Close</v-btn>
    </template>
  </v-snackbar>
</template>
