<script setup lang="ts">
/**
 * Home — the launcher. One tappable row per enabled nav entry, sized for a
 * thumb. Entries come from `nav` in app.config.ts; unnamed ones show as
 * "[Feature n]" so the shape of the app is visible before it's decided.
 */
import { useRouter } from 'vue-router'
import { brand } from '@/branding'
import { useNavigation } from '@/composables/useNavigation'
import PageLayout from '@/components/layout/PageLayout.vue'
import WireframeBlock from '@/components/generic/WireframeBlock.vue'

const router = useRouter()
const { items, hasItems } = useNavigation()
</script>

<template>
  <PageLayout scrollable>
    <div class="text-center mb-4">
      <div class="text-h6 font-weight-medium">{{ brand.name }}</div>
      <div v-if="brand.tagline" class="text-caption text-medium-emphasis">{{ brand.tagline }}</div>
    </div>

    <div v-if="hasItems" class="w-100">
      <div
        v-for="item in items"
        :key="item.name"
        class="d-flex pa-6 cursor-pointer border-b align-center"
        @click="router.push(item.path)"
      >
        <v-icon :icon="item.icon" size="28" color="primary" class="mr-4" />
        <div class="flex-grow-1">
          <span class="text-h6 font-weight-medium" :class="{ 'text-medium-emphasis': item.unassigned }">
            {{ item.label }}
          </span>
          <div v-if="item.unassigned" class="text-caption text-medium-emphasis">
            set nav[].label in app.config.ts
          </div>
        </div>
        <v-icon size="36" icon="mdi-chevron-right" color="primary" />
      </div>
    </div>

    <WireframeBlock
      v-else
      label="No features configured"
      note="Add entries to nav[] in app.config.ts"
      height="140px"
    />
  </PageLayout>
</template>
