<script setup lang="ts" generic="T extends object">
import { Check, ChevronDown, LoaderCircle, X } from 'lucide-vue-next';
import { computed, ref, useAttrs, watch } from 'vue';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/shadcn/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/shadcn/popover';
import { useFieldControl } from './FormField.control';

/**
 * A long pick-list: a button framed like a `TextInput` (44 px tall on touch, 16 px text) that opens shadcn-vue's Popover
 * with a Command list (Reka UI), growing from the button with the menu-dropdown recipe. `options` are `{ value, label }`
 * (`optionLabel` / `optionValue` rename the keys); `filter` adds the search box in the list (its `@filter` event carries
 * `{ value }`, the text, for a server-side search; the list is also narrowed by the typed text), `loading` shows a fetch in
 * progress, `clearable` lets the choice be taken back (the model becomes null). Slots `#value` (`{ value, placeholder }`) and
 * `#option` (`{ option, index }`) draw a custom choice. Inside a `FormField` it takes the field's id and description; otherwise
 * name it with `aria-label` or `aria-labelledby`. `class` goes to the frame, other attributes to the button.
 */
defineOptions({ inheritAttrs: false });
const model = defineModel<string | number | null>();
const props = withDefaults(
  defineProps<{
    options: T[];
    optionLabel?: string;
    optionValue?: string;
    placeholder?: string;
    filter?: boolean;
    filterPlaceholder?: string;
    emptyFilterMessage?: string;
    /** The search box's accessible name (it has no visible label). */
    filterLabel?: string;
    /** Ids of elements that describe the box (an error line), when it is not inside a `FormField`. */
    describedBy?: string;
    loading?: boolean;
    clearable?: boolean;
    invalid?: boolean;
  }>(),
  {
    optionLabel: 'label',
    optionValue: 'value',
    placeholder: undefined,
    filterPlaceholder: undefined,
    emptyFilterMessage: undefined,
    filterLabel: undefined,
    describedBy: undefined,
  },
);
const emit = defineEmits<{ filter: [event: { value: string }] }>();
const field = useFieldControl();
const attrs = useAttrs();
const isInvalid = computed(() => props.invalid || field?.value.invalid === 'true');
const isOpen = ref(false);

const valueOf = (option: T) =>
  (option as Record<string, string | number>)[props.optionValue] as string | number;
const labelOf = (option: T) =>
  String((option as Record<string, string | number | undefined>)[props.optionLabel] ?? '');
const chosen = computed(() => props.options.find((option) => valueOf(option) === model.value));
const hasValue = computed(
  () => model.value !== null && model.value !== undefined && model.value !== '',
);
const buttonAttrs = computed(() => {
  const rest = { ...attrs };
  delete rest.class;
  return rest;
});

function pick(option: T) {
  model.value = valueOf(option);
  isOpen.value = false;
}
function clear() {
  model.value = null;
}

/** The typed text goes to `@filter`; when the list closes the search starts over, so the next opening is not stuck on it. */
let lastFilter = '';
function onFilter(value: string | number) {
  lastFilter = String(value);
  emit('filter', { value: lastFilter });
}
watch(isOpen, (open) => {
  if (!open && lastFilter) onFilter('');
});
</script>

<template>
  <div class="relative flex min-w-0" :class="attrs.class">
    <Popover v-model:open="isOpen">
      <PopoverTrigger as-child>
        <button
          v-bind="buttonAttrs"
          :id="field?.id"
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          :aria-expanded="isOpen"
          :aria-invalid="isInvalid || undefined"
          :aria-describedby="describedBy ?? field?.describedBy"
          class="flex min-h-(--qh-control) w-full min-w-0 cursor-pointer items-center gap-2 rounded-cell border bg-card pl-3 text-base text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          :class="[
            isInvalid ? 'border-destructive' : 'border-input',
            clearable && hasValue ? 'pr-14' : 'pr-3',
          ]"
        >
          <span
            class="min-w-0 flex-1 truncate py-2 text-left"
            :class="!hasValue && 'text-muted-foreground'"
          >
            <slot name="value" :value="model" :placeholder="placeholder">
              {{ chosen ? labelOf(chosen) : placeholder }}
            </slot>
          </span>
          <ChevronDown class="size-4 shrink-0" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        class="w-(--reka-popover-trigger-width) min-w-48 gap-0 p-0"
        @open-auto-focus="(event: Event) => !filter && event.preventDefault()"
      >
        <Command :model-value="model ?? ''" class="rounded-cell!">
          <CommandInput
            v-if="filter"
            :placeholder="filterPlaceholder"
            :aria-label="filterLabel"
            class="text-base"
            @update:model-value="onFilter"
          />
          <CommandList>
            <div
              v-if="loading"
              role="status"
              class="flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground"
            >
              <LoaderCircle aria-hidden="true" class="size-4 motion-safe:animate-spin" />
              {{ $t('common.loading') }}
            </div>
            <CommandEmpty>{{ emptyFilterMessage }}</CommandEmpty>
            <CommandGroup>
              <CommandItem
                v-for="(option, index) in options"
                :key="String(valueOf(option))"
                :value="valueOf(option)"
                class="min-h-10 touch:min-h-11"
                @select="pick(option)"
              >
                <slot name="option" :option="option" :index="index">{{ labelOf(option) }}</slot>
                <Check v-if="valueOf(option) === model" class="ml-auto" aria-hidden="true" />
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
    <button
      v-if="clearable && hasValue"
      type="button"
      :aria-label="$t('common.clearChoice')"
      class="absolute inset-y-0 right-8 inline-flex min-w-(--qh-control-sm) items-center justify-center rounded-cell text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      @click="clear"
    >
      <X class="size-4" aria-hidden="true" />
    </button>
  </div>
</template>
