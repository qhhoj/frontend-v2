<script setup lang="ts">
import { computed, provide, useId } from 'vue';
import { Field, FieldDescription, FieldLabel } from '@/components/shadcn/field';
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
</script>

<template>
  <!-- `*:w-auto`: a child keeps the width its own class gives it (shadcn's `*:w-full` would fight it); the column stretches the rest. -->
  <Field class="gap-1.5 *:w-auto">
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
