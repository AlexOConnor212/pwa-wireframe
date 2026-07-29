<script setup lang="ts">
/**
 * Stand-in for a feature screen. Every nav entry routes here until you point
 * its route at a real component (see src/router/index.ts). It shows the layout
 * a typical screen uses — header, scrolling content, sticky action footer — so
 * the wireframe communicates structure rather than a blank page.
 */
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useNavigation } from '@/composables/useNavigation'
import PageLayout from '@/components/layout/PageLayout.vue'
import PageHeader from '@/components/layout/PageHeader.vue'
import WireframeBlock from '@/components/generic/WireframeBlock.vue'

const route = useRoute()
const { items } = useNavigation()

const title = computed(
  () => items.value.find((item) => item.name === route.name)?.label ?? '[Screen]',
)
</script>

<template>
  <PageLayout>
    <template #header>
      <PageHeader :title="title" :ancestors="[{ label: 'Home', to: '/' }]">
        <template #append>
          <v-btn icon="mdi-refresh" variant="text" size="small" color="primary" />
        </template>
      </PageHeader>
    </template>

    <div class="d-flex flex-column ga-3">
      <WireframeBlock label="Filters / search" note="search input, chips, date range" height="72px" />
      <WireframeBlock label="Results" note="cards or data table" :rows="4" />
      <WireframeBlock label="Detail panel" note="selection summary" height="96px" />
    </div>

    <template #footer>
      <div class="pa-3 footer-bar">
        <v-btn block variant="flat">[Primary action]</v-btn>
      </div>
    </template>
  </PageLayout>
</template>

<style scoped>
.footer-bar {
  background: rgb(var(--v-theme-surface));
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.12);
}
</style>
