<script setup lang="ts">
/**
 * WireframeBlock — a labelled dashed box standing in for content that hasn't
 * been built yet. Delete these as real components take their place; the file
 * itself can go once none are left.
 */
withDefaults(
  defineProps<{
    label?: string
    /** Rendered small under the label — what this region will hold. */
    note?: string
    height?: string
    /** Fake list rows instead of an empty box. */
    rows?: number
  }>(),
  { label: 'Content', note: '', height: '120px', rows: 0 },
)
</script>

<template>
  <div class="wf-block" :style="{ minHeight: rows ? 'auto' : height }">
    <div class="wf-block__head">
      <span class="wf-block__label">{{ label }}</span>
      <span v-if="note" class="wf-block__note">{{ note }}</span>
    </div>

    <div v-if="rows" class="wf-block__rows">
      <div v-for="row in rows" :key="row" class="wf-block__row">
        <div class="wf-block__bar wf-block__bar--wide" />
        <div class="wf-block__bar wf-block__bar--narrow" />
      </div>
    </div>

    <slot />
  </div>
</template>

<style scoped>
.wf-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border: 1px dashed rgba(var(--v-theme-on-surface), 0.3);
  border-radius: 8px;
  background: rgba(var(--v-theme-on-surface), 0.02);
}

.wf-block__head {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}

.wf-block__label {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0.6;
}

.wf-block__note {
  font-size: 0.72rem;
  opacity: 0.45;
}

.wf-block__rows {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wf-block__row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}

.wf-block__row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.wf-block__bar {
  height: 10px;
  border-radius: 3px;
  background: rgba(var(--v-theme-on-surface), 0.1);
}

.wf-block__bar--wide {
  width: 62%;
}

.wf-block__bar--narrow {
  width: 34%;
}
</style>
