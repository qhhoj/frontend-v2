<script setup lang="ts">
import { Check } from '@lucide/vue';
import { WIZARD_STEPS, stepStatusOf } from './polygon-wizard';
import type { WizardStep } from './polygon-wizard';

/**
 * The three steps as an underline strip (state, not links); the current one is `aria-current`, the
 * earlier ones carry a check.
 */
defineProps<{ current: WizardStep }>();
const MARK_CLASS = {
  done: 'bg-verdict-ac-bg text-verdict-ac',
  current: 'bg-primary text-primary-foreground',
  upcoming: 'bg-muted text-muted-foreground',
} as const;
</script>

<template>
  <ol
    :aria-label="$t('admin.polygonLink.wizard.stepsLabel')"
    class="m-0 flex list-none flex-wrap gap-x-1 border-b border-border p-0"
  >
    <li
      v-for="(step, index) in WIZARD_STEPS"
      :key="step"
      :aria-current="stepStatusOf(step, current) === 'current' ? 'step' : undefined"
      class="-mb-px flex min-h-10 items-center gap-2 border-b-2 px-3 text-sm font-medium touch:min-h-11"
      :class="
        stepStatusOf(step, current) === 'current'
          ? 'border-primary font-semibold text-foreground'
          : 'border-transparent text-muted-foreground'
      "
    >
      <span
        aria-hidden="true"
        class="inline-flex size-6 items-center justify-center rounded-full text-caption leading-4 font-semibold"
        :class="MARK_CLASS[stepStatusOf(step, current)]"
      >
        <Check v-if="stepStatusOf(step, current) === 'done'" class="size-3.5" />
        <span v-else>{{ index + 1 }}</span>
      </span>
      {{ $t(`admin.polygonLink.wizard.steps.${step}`) }}
    </li>
  </ol>
</template>
