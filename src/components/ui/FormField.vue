<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, provide, useId, useTemplateRef, watch } from 'vue';
import { Field, FieldDescription, FieldLabel } from '@/components/shadcn/field';
import { useMotionAllowed } from '@/lib/use-motion-allowed';
import { FIELD_CONTROL } from './FormField.control';
import type { FieldControl } from './FormField.control';
import FormFieldError from './FormFieldError.vue';

/**
 * One labelled field (shadcn `Field`): the label (with `#label-end` on its right), the control in the default slot, `#after` (a
 * meter, a counter), then the hint, or the error in its place. The control gets `id`, `describedBy` and `invalid` as slot props and
 * by inject (`TextInput`, `SelectField`, `TextArea` read them on their own). `required` adds a star and a hidden "bắt buộc";
 * `optional` adds "(tùy chọn)". `describedBy` adds ids of other elements that describe the control.
 * `scale="admin"` keeps the admin forms' smaller hint until that area moves to one size.
 */
const props = withDefaults(
  defineProps<{
    label: string;
    hint?: string;
    error?: string;
    inputId?: string;
    required?: boolean;
    optional?: boolean;
    describedBy?: string;
    scale?: 'meta' | 'admin';
  }>(),
  {
    hint: undefined,
    error: undefined,
    inputId: undefined,
    describedBy: undefined,
    scale: 'meta',
  },
);
/** A fixed `inputId` gives a form stable ids (`problem-name`); otherwise the generated one (useId runs unconditionally). */
const generatedId = useId();
const id = props.inputId ?? generatedId;
const hintId = `${id}-hint`;
const errorId = `${id}-error`;
const control = computed<FieldControl>(() => {
  const ownId = props.error ? errorId : props.hint ? hintId : undefined;
  return {
    id,
    describedBy: [ownId, props.describedBy].filter(Boolean).join(' ') || undefined,
    invalid: props.error ? 'true' : undefined,
  };
});
provide(FIELD_CONTROL, control);

/**
 * transitions.dev 12 (error state shake): the control shakes once when the error appears or its text changes. The control is found
 * by the id this field owns (the slot's children keep their own widths, so the field wraps nothing); the shake is one keyframe
 * run (`t-input is-shaking`, theme/transitions/error-shake.css) and never loops. An error that is already there when the field
 * mounts does not shake, and nothing moves under reduced motion or in low-power mode.
 */
const motion = useMotionAllowed();
const root = useTemplateRef<{ $el: HTMLElement }>('root');
let shaken: HTMLElement | null = null;
function shake() {
  const target = root.value?.$el.querySelector<HTMLElement>(`[id="${id}"]`);
  if (!target) return;
  const box = target.closest<HTMLElement>('[data-slot=input-group]') ?? target;
  box.classList.remove('is-shaking');
  void box.offsetWidth;
  box.classList.add('t-input', 'is-shaking');
  shaken = box;
  box.addEventListener(
    'animationend',
    () => {
      box.classList.remove('is-shaking');
      if (shaken === box) shaken = null;
    },
    { once: true },
  );
}
watch(
  () => props.error,
  async (next) => {
    if (!next || !motion.value) return;
    await nextTick();
    shake();
  },
);
onBeforeUnmount(() => shaken?.classList.remove('is-shaking'));
</script>

<template>
  <!-- `*:w-auto`: a child keeps the width its own class gives it (shadcn's `*:w-full` would fight it); the column stretches the rest. -->
  <Field ref="root" class="gap-1.5 *:w-auto">
    <div class="flex items-baseline justify-between gap-3">
      <FieldLabel :for="id" class="leading-snug">
        {{ label
        }}<template v-if="required"
          ><span aria-hidden="true" class="ml-0.5 text-destructive">*</span
          ><span class="sr-only">{{ $t('form.required') }}</span></template
        ><span v-if="optional" class="font-normal text-muted-foreground">{{
          ` ${$t('form.optional')}`
        }}</span>
      </FieldLabel>
      <slot name="label-end" />
    </div>
    <slot v-bind="control" />
    <slot name="after" />
    <FormFieldError v-if="error" :id="errorId" :message="error" :scale="scale" />
    <FieldDescription v-else-if="hint && scale !== 'admin'" :id="hintId">{{
      hint
    }}</FieldDescription>
    <!-- The admin forms' smaller hint: a plain line, as the type scale has no shadcn counterpart for it. -->
    <p v-else-if="hint" :id="hintId" class="text-caption leading-4 text-muted-foreground">
      {{ hint }}
    </p>
  </Field>
</template>
