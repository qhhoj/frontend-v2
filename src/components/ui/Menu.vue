<!-- eslint-disable vue/multi-word-component-names -- the kit names primitives by role (docs/design-language.md). -->
<script setup lang="ts">
import type { Component } from 'vue';
import { computed, ref, useTemplateRef } from 'vue';
import type { RouteLocationRaw } from 'vue-router';
import { useRouter } from 'vue-router';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/shadcn/dropdown-menu';

export interface MenuEntry {
  label: string;
  icon?: Component;
  /** Runs on pick; a destructive item opens its confirm dialog here. */
  run?: () => void;
  to?: RouteLocationRaw;
  /** Destructive: listed last, in red, after a separator. The consumer must confirm before acting. */
  danger?: boolean;
  disabled?: boolean;
  /** A short line under the label, e.g. why a disabled item is disabled. */
  hint?: string;
  /** A separator above this item (a plain item set apart from the ones before it). Destructive items get one anyway. */
  separated?: boolean;
}

/**
 * A popup list of actions, destructive ones last and separated: shadcn-vue's DropdownMenu (Reka UI), opening with the
 * menu-dropdown recipe. The `trigger` slot draws the opener and gets `open` (aria-expanded); the opener is wired as the menu's
 * trigger (click, Enter, Space and the arrow keys open it; Escape and a pick return focus to it), so `toggle` is only kept
 * for old call sites and does nothing. `label` names the list. An item with `to` is a real link (`href`: open in a
 * new tab, copy the address). A row's "⋯" button is `RowMenu`, which fills the slot.
 */
const props = defineProps<{ items: MenuEntry[]; label: string }>();
const router = useRouter();
const isOpen = ref(false);
const trigger = useTemplateRef<{ $el: HTMLElement }>('trigger');
let opener: HTMLElement | null = null;

/**
 * Focus goes back to the opener before the item runs. A mouse pick otherwise leaves focus on the closing menu list, so a
 * confirm dialog the item opens would return focus to nothing.
 */
function runItem(item: MenuEntry) {
  (opener ?? trigger.value?.$el)?.focus();
  if (item.to) void router.push(item.to);
  else item.run?.();
}

/** A ctrl, cmd or shift click on a link item is the browser's (a new tab or window); the menu does not also navigate. */
const isModified = (event?: Event) => {
  const click = event as MouseEvent | undefined;
  return Boolean(click && (click.ctrlKey || click.metaKey || click.shiftKey));
};

function onSelect(item: MenuEntry, event: Event) {
  const original = (event as CustomEvent<{ originalEvent?: Event }>).detail?.originalEvent;
  if (item.to && isModified(original)) return;
  runItem(item);
}

/** Real links navigate through the router, so a plain click must not also reload the page. */
function onLinkClick(item: MenuEntry, event: MouseEvent) {
  if (item.to && !isModified(event)) event.preventDefault();
}

const entries = computed(() => {
  const plain = props.items.filter((item) => !item.danger);
  const danger = props.items.filter((item) => item.danger);
  return [...plain, ...danger].map((item, index, list) => ({
    item,
    href: item.to ? router.resolve(item.to).href : undefined,
    separatorBefore:
      index > 0 && (Boolean(item.separated) || (Boolean(item.danger) && !list[index - 1]?.danger)),
  }));
});

/** The opener is wired by the trigger itself: `toggle` stays for call sites that still pass it a click, `setOpener` names the element focus returns to. */
const toggle: (event?: Event) => void = () => undefined;
const setOpener = (element: HTMLElement | null) => {
  opener = element;
};
</script>

<template>
  <DropdownMenu v-model:open="isOpen" :modal="false">
    <DropdownMenuTrigger ref="trigger" as-child>
      <slot name="trigger" :toggle="toggle" :open="isOpen" :set-opener="setOpener" />
    </DropdownMenuTrigger>
    <DropdownMenuContent :aria-label="label" align="start" class="w-auto min-w-48">
      <template v-for="{ item, href, separatorBefore } in entries" :key="item.label">
        <DropdownMenuSeparator v-if="separatorBefore" />
        <DropdownMenuItem
          as-child
          :variant="item.danger ? 'destructive' : 'default'"
          :disabled="item.disabled"
          class="min-h-10 touch:min-h-11"
          @select="onSelect(item, $event)"
        >
          <a :href="href" @click="onLinkClick(item, $event)">
            <component
              :is="item.icon"
              v-if="item.icon"
              aria-hidden="true"
              :class="item.danger ? 'text-destructive' : 'text-muted-foreground'"
              :stroke-width="1.75"
            />
            <span class="flex flex-col" :class="item.hint && 'py-1.5'">
              <span>{{ item.label }}</span>
              <span v-if="item.hint" class="text-caption leading-4 text-muted-foreground">{{
                item.hint
              }}</span>
            </span>
          </a>
        </DropdownMenuItem>
      </template>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
