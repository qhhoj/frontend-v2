<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { FieldDescription } from '@/components/shadcn/field';
import { Switch as ShadcnSwitch } from '@/components/shadcn/switch';

export type SwitchSize = 'md' | 'lg';

/**
 * An on/off setting that applies at once; inside a form saved later, use a checkbox instead. shadcn's `Switch` (a
 * `role="switch"` button with `aria-checked`), named by its visible `label` (clicking the label toggles too), or by `labelledby`
 * when the page shows the title elsewhere; give one of the two. `description` and the `#note` slot describe it. `md` is a 24 × 40
 * track, `lg` (a settings row on a public page) 44 × 56; both reach 44 px on coarse pointers. `disabled` is `aria-disabled` with
 * the muted pair, never opacity: a click does nothing, and `#note` says why. The thumb moves as in
 * `theme/transitions/toggle.css`.
 */
const model = defineModel<boolean>({ required: true });
const props = withDefaults(
  defineProps<{
    label?: string;
    description?: string;
    /** The id of a title shown elsewhere on the page, instead of `label`. */
    labelledby?: string;
    disabled?: boolean;
    size?: SwitchSize;
  }>(),
  { label: undefined, description: undefined, labelledby: undefined, size: 'md' },
);
const slots = defineSlots<{ note?: () => unknown }>();
defineOptions({ name: 'UiSwitch' });
if (import.meta.env.DEV && !props.label && !props.labelledby)
  console.warn('[UiSwitch] give a `label` or a `labelledby`: the switch has no accessible name');
const labelId = useId();
const descriptionId = useId();
const noteId = useId();
const hasText = computed(() => Boolean(props.label || props.description || slots.note));
const describedBy = computed(
  () =>
    [props.description && descriptionId, slots.note && noteId].filter(Boolean).join(' ') ||
    undefined,
);

/** The track and the thumb's size, inset and travel (read by `theme/transitions/toggle.css`). */
const SIZES: Record<SwitchSize, string> = {
  md: 'data-[size=default]:h-6 data-[size=default]:w-10 after:-inset-y-2.5 [--toggle-thumb:1.125rem] [--toggle-inset:0.125rem] [--toggle-travel:1rem]',
  lg: 'data-[size=default]:h-11 data-[size=default]:w-14 after:-inset-y-0 [--toggle-thumb:2rem] [--toggle-inset:0.25rem] [--toggle-travel:0.875rem]',
};
/** A locked switch: the muted pair per state (`aria-disabled` beats the checked colours), never opacity. */
const LOCKED =
  'aria-disabled:cursor-not-allowed aria-disabled:border-border aria-disabled:data-checked:bg-primary-soft aria-disabled:data-unchecked:bg-muted';
/** The toggle recipe plays only after the first interaction, so no switch bounces on load. */
const isInit = ref(false);
const toggle = (value = !model.value) => {
  if (props.disabled) return;
  isInit.value = true;
  model.value = value;
};
</script>

<template>
  <div class="flex gap-3" :class="hasText ? 'items-start' : 'items-center'">
    <ShadcnSwitch
      size="default"
      :model-value="model"
      :data-on="model ? 'true' : 'false'"
      :aria-disabled="disabled ? 'true' : undefined"
      :aria-labelledby="labelledby ?? labelId"
      :aria-describedby="describedBy"
      :class="[
        't-toggle',
        { 'is-init': isInit },
        SIZES[size],
        LOCKED,
        hasText && size === 'md' && 'mt-0.5',
      ]"
      @update:model-value="toggle"
    />
    <div v-if="hasText" class="flex min-w-0 flex-col">
      <span
        v-if="label"
        :id="labelId"
        class="text-sm font-semibold"
        :class="!disabled && 'cursor-pointer'"
        @click="toggle()"
        >{{ label }}</span
      >
      <FieldDescription v-if="description" :id="descriptionId">{{ description }}</FieldDescription>
      <span v-if="slots.note" :id="noteId" class="text-meta text-muted-foreground"
        ><slot name="note"
      /></span>
    </div>
  </div>
</template>
