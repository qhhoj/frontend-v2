<script setup lang="ts">
import { Search, X } from 'lucide-vue-next';
import { onBeforeUnmount, ref, useTemplateRef, watch } from 'vue';
import { useMotionAllowed } from '@/lib/use-motion-allowed';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/shadcn/input-group';
import { GROUP_CLASSES, GROUP_INPUT_CLASSES } from './FormField.control';
import { useSplitAttrs } from './split-attrs';

/**
 * The search box of a list (shadcn `InputGroup`): magnifier at the left, 16 px text on touch, a control tall (44 px on touch;
 * 36 px, 32 in admin), and a clear button once there is text (`clearable`, on by default). `debounce` (ms) delays `v-model`
 * after typing stops; without it every keystroke updates it. Clearing applies to `v-model` at once; the typed text then flies down
 * and fades (transitions.dev 13, reduced form: no mirror layer or per-word glow, `t-clear-out` on the input) before the box empties. `label` is the accessible name; `class`
 * goes to the frame, other attributes (`maxlength`, `@keydown`) to the input.
 */
defineOptions({ inheritAttrs: false });
const props = withDefaults(
  defineProps<{ label: string; placeholder?: string; debounce?: number; clearable?: boolean }>(),
  { placeholder: undefined, debounce: 0, clearable: true },
);
const model = defineModel<string>({ default: '' });
const { frame, input } = useSplitAttrs();
const typed = ref(model.value);
let timer: ReturnType<typeof setTimeout> | undefined;

watch(typed, (text) => {
  clearTimeout(timer);
  if (!props.debounce || text === '') return commit(text);
  timer = setTimeout(() => commit(text), props.debounce);
});
watch(model, (text) => {
  if (timer === undefined && !clearing.value && text !== typed.value) typed.value = text;
});
onBeforeUnmount(() => clearTimeout(timer));

function commit(text: string) {
  timer = undefined;
  if (text !== model.value) model.value = text;
}
const field = useTemplateRef<{ $el: HTMLElement }>('field');
const motion = useMotionAllowed();
const clearing = ref(false);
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
  if (clearing.value) return;
  field.value?.$el.focus();
  if (!motion.value) {
    typed.value = '';
    return;
  }
  clearing.value = true;
  const was = typed.value;
  clearTimeout(timer);
  commit('');
  clearTimer = setTimeout(() => {
    clearing.value = false;
    if (typed.value === was) typed.value = '';
  }, clearMs());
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
      v-model="typed"
      type="search"
      :aria-label="label"
      :placeholder="placeholder ?? label"
      :class="[
        GROUP_INPUT_CLASSES,
        'appearance-none [&::-webkit-search-cancel-button]:hidden',
        clearing && 't-clear-out',
      ]"
    />
    <InputGroupAddon v-if="clearable && typed && !clearing" align="inline-end" class="py-0">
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
