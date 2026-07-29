<script setup lang="ts">
/**
 * PageHeader — back button + breadcrumb trail, for views nested below home.
 * Back always goes back in history; breadcrumbs push their target route.
 */
import { useRouter } from 'vue-router'
import type { RouteLocationRaw } from 'vue-router'

export interface Breadcrumb {
  label: string
  to: RouteLocationRaw
}

defineProps<{
  title: string
  ancestors?: Breadcrumb[]
}>()

const router = useRouter()
</script>

<template>
  <div class="pa-3 border-b d-flex align-center justify-space-between">
    <v-btn icon variant="text" size="small" class="flex-shrink-0 mr-1" @click="router.go(-1)">
      <v-icon icon="mdi-arrow-left" />
    </v-btn>

    <div class="d-flex align-center text-body-2 flex-grow-1 min-width-0">
      <template v-for="(crumb, index) in ancestors" :key="index">
        <span class="text-primary cursor-pointer flex-shrink-0" @click="router.push(crumb.to)">
          {{ crumb.label }}
        </span>
        <v-icon size="14" icon="mdi-chevron-right" class="mx-1 text-medium-emphasis flex-shrink-0" />
      </template>
      <span class="text-medium-emphasis text-truncate">{{ title }}</span>
    </div>

    <div class="flex-shrink-0 ml-1">
      <slot name="append" />
    </div>
  </div>
</template>

<style scoped>
.min-width-0 {
  min-width: 0;
}
</style>
