<script setup lang="ts">
import { useRouter } from 'vue-router'
import { brand } from '@/branding'
import PageLayout from '@/components/layout/PageLayout.vue'

const router = useRouter()
</script>

<template>
  <PageLayout scrollable>
    <div class="text-center pa-8">
      <v-icon size="56" icon="mdi-map-marker-question-outline" color="primary" class="mb-4" />
      <div class="text-h6 mb-2">Page not found</div>
      <div class="text-body-2 text-medium-emphasis mb-6">
        That address doesn't exist in {{ brand.name }}.
      </div>
      <v-btn variant="flat" @click="router.push('/')">Back to home</v-btn>
    </div>
  </PageLayout>
</template>
