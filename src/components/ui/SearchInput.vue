<script setup lang="ts">
import { Search, X } from 'lucide-vue-next';
import { onBeforeUnmount, ref, useTemplateRef, watch } from 'vue';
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
 * after typing stops; without it every keystroke updates it. Clearing applies at once. `label` is the accessible name; `class`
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
  if (timer === undefined && text !== typed.value) typed.value = text;
});
onBeforeUnmount(() => clearTimeout(timer));

function commit(text: string) {
  timer = undefined;
  if (text !== model.value) model.value = text;
}
const field = useTemplateRef<{ $el: HTMLElement }>('field');
/** The clear button goes away with the text, so focus moves back to the box (it would otherwise fall to the page). */
function clear() {
  typed.value = '';
  field.value?.$el.focus();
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
      :class="[GROUP_INPUT_CLASSES, 'appearance-none [&::-webkit-search-cancel-button]:hidden']"
    />
    <InputGroupAddon v-if="clearable && typed" align="inline-end" class="py-0">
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
