<script setup lang="ts">
import { computed } from 'vue';
import { Check } from 'lucide-vue-next';
import type { EditableProblem } from '@/api/types/problem-editing';
import AppButton from '@/components/ui/AppButton.vue';
import Notice from '@/components/ui/Notice.vue';
import { useProblemDataQuery } from './data/problem-data.queries';
import { isSetupOpen, nextStep, setupSteps } from './setup-steps';
import type { SetupStep } from './setup-steps';

/**
 * While a problem is private, one `Notice` under the tabs: the progress ("4/6"), the next step with its button
 * ("Tiếp theo: Tải test lên") and the full step list behind the notice's "Chi tiết"; shown while `isSetupOpen`.
 */
const props = defineProps<{ problem: EditableProblem }>();
// A public problem shows no checklist, so its test data is not read here.
const data = useProblemDataQuery(
  () => props.problem.code,
  () => !props.problem.isPublic,
);
const steps = computed(() => setupSteps(props.problem, data.data.value?.cases ?? null));
const next = computed(() => nextStep(steps.value));
const doneCount = computed(() => steps.value.filter((step) => step.isDone).length);
const isOpen = computed(() => isSetupOpen(props.problem, steps.value));
const audience = computed(() => (props.problem.isOrganizationPrivate ? 'members' : 'everyone'));
const titleKey = (step: SetupStep) =>
  step.id === 'publish'
    ? `admin.creation.steps.publish.${audience.value}`
    : `admin.creation.steps.${step.id}.title`;
const linkOf = (step: SetupStep) => ({
  name: step.routeName,
  params: { code: props.problem.code },
});
</script>

<template>
  <Notice
    v-if="isOpen"
    data-testid="problem-setup"
    :tone="next ? 'info' : 'success'"
    :aria-label="$t('admin.creation.steps.label')"
  >
    <p class="m-0">
      <b>{{ $t('admin.creation.steps.heading') }}</b>
      <span
        role="img"
        :aria-label="$t('admin.creation.steps.progress', { done: doneCount, total: steps.length })"
        class="ml-1 font-mono tabular-nums"
        ><span aria-hidden="true">{{ doneCount }}/{{ steps.length }}</span></span
      >
      <template v-if="next">
        <span aria-hidden="true"> · </span>
        {{ `${$t('admin.creation.steps.next')} ${$t(titleKey(next))}` }}
      </template>
      <template v-else>
        <span aria-hidden="true"> · </span>{{ $t('admin.creation.steps.ready') }}
      </template>
    </p>
    <template v-if="next" #action>
      <AppButton tone="primary" :to="linkOf(next)">
        {{ $t(`admin.creation.steps.${next.id}.action`) }}
      </AppButton>
    </template>
    <template #details>
      <ol id="problem-setup-steps" class="m-0 flex list-none flex-col gap-1.5 p-0">
        <li
          v-for="(step, index) in steps"
          :key="step.id"
          :data-step="step.id"
          :aria-current="step === next ? 'step' : undefined"
          class="flex items-start gap-3 text-foreground"
        >
          <span
            aria-hidden="true"
            class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill border text-tiny leading-4 font-semibold"
            :class="
              step.isDone
                ? 'border-positive bg-positive text-primary-foreground'
                : 'border-border-strong text-muted-foreground'
            "
          >
            <Check v-if="step.isDone" class="size-3" :stroke-width="3" />
            <template v-else>{{ index + 1 }}</template>
          </span>
          <span class="flex min-w-0 flex-1 flex-col">
            <span :class="step === next && 'font-semibold'">{{ $t(titleKey(step)) }}</span>
            <span class="text-meta text-muted-foreground">{{
              $t(`admin.creation.steps.${step.id}.hint`)
            }}</span>
            <span class="sr-only">{{
              step.isDone ? $t('admin.creation.steps.done') : $t('admin.creation.steps.todo')
            }}</span>
          </span>
        </li>
      </ol>
    </template>
  </Notice>
</template>
