<script setup lang="ts">
import { ChevronDown } from '@lucide/vue';
import { useId } from 'vue';
import Chip from './Chip.vue';

/**
 * The closed block stays in the DOM, so a form inside keeps its values, and it is `inert`.
 * Reka's Collapsible uses `hidden`, which cannot animate the height.
 */
const open = defineModel<boolean>('open', { default: false });
defineProps<{ label: string; count?: number | string | null }>();
defineOptions({ name: 'UiDisclosure' });
const panelId = useId();
</script>

<template>
  <div class="t-acc" :data-open="String(open)">
    <button
      type="button"
      class="t-acc-head flex min-h-11 w-full items-center gap-2 rounded-control py-2.5 text-left text-sm font-medium hover:underline focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      :aria-expanded="open"
      :aria-controls="panelId"
      @click="open = !open"
    >
      <span class="min-w-0">{{ label }}</span>
      <Chip v-if="count != null" size="sm">{{ count }}</Chip>
      <slot name="summary" />
      <span class="t-acc-chevron ml-auto shrink-0 text-muted-foreground">
        <ChevronDown aria-hidden="true" class="size-4" :stroke-width="1.5" />
      </span>
    </button>
    <div :id="panelId" class="t-acc-panel" v-bind="open ? {} : { inert: true }">
      <div class="t-acc-panel-inner">
        <div class="pt-2"><slot /></div>
      </div>
    </div>
  </div>
</template>
