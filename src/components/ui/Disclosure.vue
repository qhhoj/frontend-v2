<script setup lang="ts">
import { ChevronDown } from 'lucide-vue-next';
import { useId } from 'vue';
import Chip from './Chip.vue';

/**
 * Shows or hides a block behind one 44 px line: the label, an optional count and a chevron. `#summary` follows the label (a "set"
 * dot, a short value). The block stays in the DOM while closed so a form inside keeps its values; closed, it is `inert` (out of
 * the tab order and the accessibility tree). The look is shadcn's Accordion trigger (medium text, underlined on hover); the
 * motion is transitions.dev 21 (the panel's height grows on a grid row, the chevron flips). Reka's Collapsible hides its content
 * with `hidden`, which a height tween cannot animate, so the open state is the model here.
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
