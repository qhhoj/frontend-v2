<script setup lang="ts">
import { Pencil } from '@lucide/vue';
import type { RouteLocationRaw } from 'vue-router';

/** The "Edit in admin" link of a public page. */
defineProps<{
  /** Null when the viewer cannot edit the object, and then nothing renders. */
  to: RouteLocationRaw | null;
}>();
</script>

<template>
  <RouterLink
    v-if="to"
    :to="to"
    data-testid="admin-edit-link"
    :aria-label="$t('adminEdit.label')"
    :title="$t('adminEdit.label')"
    class="relative inline-flex size-8 shrink-0 items-center justify-center rounded-pill border border-border-strong bg-card text-foreground before:absolute before:-inset-1.5 before:content-[''] hover:bg-accent"
  >
    <Pencil aria-hidden="true" class="size-4" />
  </RouterLink>
</template>
