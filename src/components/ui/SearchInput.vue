<script setup lang="ts">
import { Search, X } from '@lucide/vue';
import { onBeforeUnmount, ref, useTemplateRef } from 'vue';
import { useMotionAllowed } from '@/lib/use-motion-allowed';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/shadcn/input-group';
import { GROUP_CLASSES, GROUP_INPUT_CLASSES } from './FormField.control';
import { useSplitAttrs } from './split-attrs';

/** The search box of a list. `class` goes to the frame and other attributes go to the input. */
defineOptions({ inheritAttrs: false });
withDefaults(
  defineProps<{
    /** The accessible name of the box. */
    label: string;
    placeholder?: string;
    clearable?: boolean;
  }>(),
  {
    placeholder: undefined,
    clearable: true,
  },
);
const model = defineModel<string>({ default: '' });
const { frame, input } = useSplitAttrs();
const field = useTemplateRef<{ $el: HTMLInputElement }>('field');
const motion = useMotionAllowed();
/** The cleared text while it animates out, and where it stood in the frame. */
const leaving = ref<{ text: string; left: string } | null>(null);
let clearTimer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(clearTimer));

/** `--clear-out-dur` in ms (a timer ends the animation: animationend never fires where animations are off). */
function clearMs(): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--clear-out-dur');
  const value = parseFloat(raw);
  return Number.isFinite(value) ? (raw.includes('ms') ? value : value * 1000) : 400;
}
/** The clear button goes away with the text, so focus moves back to the box (it would otherwise fall to the page). */
function clear() {
  const box = field.value?.$el;
  box?.focus();
  if (box && motion.value) {
    leaving.value = {
      text: model.value,
      left: `${box.offsetLeft + parseFloat(getComputedStyle(box).paddingLeft || '0')}px`,
    };
    clearTimeout(clearTimer);
    clearTimer = setTimeout(() => (leaving.value = null), clearMs());
  }
  model.value = '';
}
</script>

<template>
  <InputGroup v-bind="frame" :class="GROUP_CLASSES">
    <InputGroupAddon align="inline-start" class="py-0">
      <Search aria-hidden="true" />
    </InputGroupAddon>
    <InputGroupInput
      ref="field"
      v-bind="input"
      v-model="model"
      type="search"
      :aria-label="label"
      :placeholder="placeholder ?? label"
      :class="[
        GROUP_INPUT_CLASSES,
        'appearance-none [&::-webkit-search-cancel-button]:hidden',
        leaving && 'placeholder:text-transparent',
      ]"
    />
    <span
      v-if="leaving && !model"
      aria-hidden="true"
      class="t-clear-out pointer-events-none absolute right-2.5 truncate text-base md:text-sm"
      :style="{ left: leaving.left }"
      >{{ leaving.text }}</span
    >
    <InputGroupAddon v-if="clearable && model" align="inline-end" class="py-0">
      <InputGroupButton
        size="icon-sm"
        class="touch:size-11"
        :aria-label="$t('common.clearSearch')"
        @click="clear"
      >
        <X aria-hidden="true" />
      </InputGroupButton>
    </InputGroupAddon>
  </InputGroup>
</template>
