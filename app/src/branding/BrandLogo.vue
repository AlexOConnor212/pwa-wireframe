<script setup lang="ts">
/**
 * BrandLogo — the one place a logo is rendered.
 *
 * Assigned  (brand.config.ts assets.banner / assets.logo): shows the image.
 * Unassigned: shows a dashed placeholder box saying where to set it, so an
 * unbranded build never looks broken — it looks like a wireframe.
 */
import { computed } from 'vue'
import { brand, usingPlaceholderAssets } from './index'

const props = withDefaults(
  defineProps<{
    /** 'banner' = wide lockup, 'mark' = square icon. */
    variant?: 'banner' | 'mark'
    /** CSS height, e.g. '60px'. */
    height?: string
    /** Hide the "set assets.banner" hint even while unassigned. */
    quiet?: boolean
  }>(),
  { variant: 'banner', height: '60px', quiet: false },
)

const src = computed(() => (props.variant === 'banner' ? brand.banner : brand.logo))
const configKey = computed(() =>
  props.variant === 'banner' ? 'assets.banner' : 'assets.logo',
)
const showHint = computed(() => usingPlaceholderAssets.value && !props.quiet)
</script>

<template>
  <div class="brand-logo" :style="{ height }">
    <div v-if="showHint" class="brand-logo__placeholder" :aria-label="`${configKey} unassigned`">
      <span class="brand-logo__placeholder-label">
        {{ variant === 'banner' ? 'LOGO' : 'ICON' }}
      </span>
      <span class="brand-logo__placeholder-hint">{{ configKey }}</span>
    </div>

    <v-img v-else :src="src" :height="height" :alt="brand.name" class="bg-transparent" contain />
  </div>
</template>

<style scoped>
.brand-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  overflow: hidden;
}

/* Dashed = "nothing is assigned here yet" — the wireframe language used by
   WireframeBlock too, so placeholders are recognisable at a glance. */
.brand-logo__placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  border: 1px dashed rgba(var(--v-theme-on-surface), 0.35);
  border-radius: 6px;
  line-height: 1.1;
}

.brand-logo__placeholder-label {
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  opacity: 0.6;
}

.brand-logo__placeholder-hint {
  font-size: 0.62rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  opacity: 0.45;
}
</style>
