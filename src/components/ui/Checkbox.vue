<script setup lang="ts">
import { computed, useId } from 'vue';
import { Checkbox as ShadcnCheckbox } from '@/components/shadcn/checkbox';
import CheckDraw from './CheckDraw.vue';
import { CHECKBOX_DISABLED, CHOICE_ROW } from './choice-classes';

/**
 * For a yes or no field of a form saved later; a setting that applies at once uses a switch.
 * Extra attributes go to the box.
 */
defineOptions({ name: 'UiCheckbox', inheritAttrs: false });
const model = defineModel<boolean>({ required: true });
const props = withDefaults(
  defineProps<{
    /** Without it, the caller names the box with `aria-label`. */
    label?: string;
    description?: string;
    disabled?: boolean;
    inputId?: string;
  }>(),
  { label: undefined, description: undefined, disabled: false, inputId: undefined },
);
const emit = defineEmits<{ change: [checked: boolean] }>();
const generatedId = useId();
const id = computed(() => props.inputId ?? generatedId);
function update(value: boolean | 'indeterminate') {
  const next = value === true;
  model.value = next;
  emit('change', next);
}
</script>

<template>
  <!-- The whole row is the label, so the 44 px touch row clicks; a box without text grows 12 px of
       label padding (not an overlay, so it never covers a neighbour). -->
  <label
    :class="[
      CHOICE_ROW,
      disabled ? 'cursor-not-allowed' : 'cursor-pointer',
      !label && 'touch:-m-3 touch:p-3',
    ]"
  >
    <ShadcnCheckbox
      v-bind="$attrs"
      :id="id"
      :model-value="model"
      :disabled="disabled"
      :class="['t-check mt-0.5 touch:mt-0', CHECKBOX_DISABLED]"
      @update:model-value="update"
    >
      <CheckDraw />
    </ShadcnCheckbox>
    <span v-if="label" class="flex min-w-0 flex-col">
      <span class="text-sm font-semibold" :class="{ 'text-muted-foreground': disabled }">{{
        label
      }}</span>
      <span v-if="description" class="text-meta text-muted-foreground">{{ description }}</span>
    </span>
  </label>
</template>
