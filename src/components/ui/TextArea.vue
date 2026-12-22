<script setup lang="ts">
import { Textarea } from '@/components/shadcn/textarea';
import { TEXTAREA_CLASSES, useFieldControl } from './FormField.control';

/**
 * A multi-line text box (shadcn `Textarea`), at least one control tall; `rows` counts. Inside a
 * `FormField` it takes the field's id and description.
 */
const model = defineModel<string>();
const field = useFieldControl();
</script>

<template>
  <Textarea
    :id="field?.id"
    v-model="model"
    :aria-describedby="field?.describedBy"
    :aria-invalid="field?.invalid"
    :class="TEXTAREA_CLASSES"
  />
</template>
