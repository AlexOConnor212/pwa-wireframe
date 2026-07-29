<script setup lang="ts">
/**
 * PageLayout — shared wrapper for every top-level view.
 *
 * Props:
 *   title      — optional page title (omit on views with their own header)
 *   scrollable — true: the page scrolls as a whole.
 *                false (default): the page fits the viewport and the content
 *                area scrolls internally, keeping header/footer fixed — the
 *                behaviour you want for list and detail screens on a phone.
 *
 * Slots: header (fixed, above content), default (content), footer (sticky).
 */
defineProps<{
  title?: string
  scrollable?: boolean
}>()
</script>

<template>
  <main :class="['page-layout', scrollable ? 'page-layout--scroll' : 'page-layout--fixed']">
    <div v-if="$slots.header" class="page-layout__header">
      <slot name="header" />
    </div>

    <div class="page-layout__content">
      <h1 v-if="title" class="text-h5 font-weight-medium page-layout__title">{{ title }}</h1>
      <slot />
    </div>

    <div v-if="$slots.footer" class="page-layout__footer">
      <slot name="footer" />
    </div>
  </main>
</template>

<style scoped>
.page-layout {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.page-layout__header {
  flex: 0 0 auto;
}

/* 64px = app bar height. */
.page-layout--fixed {
  height: calc(100vh - 64px);
}

.page-layout--fixed .page-layout__content {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}

.page-layout--scroll {
  min-height: calc(100vh - 64px);
}

.page-layout--scroll .page-layout__content {
  flex: 1 1 auto;
}

.page-layout__content {
  padding: 12px;
}

.page-layout__title {
  text-align: center;
  padding: 4px 0 8px;
}

.page-layout__footer {
  flex: 0 0 auto;
  position: sticky;
  bottom: 0;
  width: 100%;
  z-index: 1008;
}
</style>
