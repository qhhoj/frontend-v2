<script setup lang="ts">
import { cn } from 'cn';
import { computed, useAttrs } from 'vue';
import { Input } from '@/components/shadcn/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/shadcn/input-group';
import {
  CONTROL_CLASSES,
  GROUP_CLASSES,
  GROUP_INPUT_CLASSES,
  useControlWiring,
} from './FormField.control';
import { useSplitAttrs } from './split-attrs';

/**
 * A text input (shadcn `Input`), a control tall (36 px, 32 in admin, 44 on touch), 16 px text on touch. Inside a `FormField` it
 * takes the field's id and description. `#prefix` and `#suffix` sit inside the frame (a `InputGroup`: a unit like "MB", a slug start
 * like "qhhoj.com/", an icon, a button); a tap on them focuses the input. Extra attributes (`type`, `min`, `inputmode`) go to the
 * input; `class` too, or to the frame when there is a prefix or suffix.
 */
defineOptions({ inheritAttrs: false });
const model = defineModel<string | number>();
const attrs = useAttrs();
const wiring = useControlWiring();
const { frame, input } = useSplitAttrs();
const bare = computed(() => ({
  ...attrs,
  class: cn(CONTROL_CLASSES, attrs.class),
  ...wiring.value,
}));
const grouped = computed(() => ({ ...input.value, ...wiring.value }));
</script>

<template>
  <Input v-if="!$slots.prefix && !$slots.suffix" v-bind="bare" v-model="model" />
  <InputGroup v-else v-bind="frame" :class="GROUP_CLASSES">
    <!-- py-0: the addon's own padding plus a 32 px button would make the frame 44 px tall, taller than every other control. -->
    <InputGroupAddon v-if="$slots.prefix" align="inline-start" class="py-0"
      ><slot name="prefix"
    /></InputGroupAddon>
    <InputGroupInput v-bind="grouped" v-model="model" :class="GROUP_INPUT_CLASSES" />
    <InputGroupAddon v-if="$slots.suffix" align="inline-end" class="py-0"
      ><slot name="suffix"
    /></InputGroupAddon>
  </InputGroup>
</template>
