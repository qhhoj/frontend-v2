<!-- eslint-disable vue/multi-word-component-names -- the kit names primitives by role (docs/design-language.md). -->
<script setup lang="ts">
import { X } from 'lucide-vue-next';
import { computed, useSlots, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/shadcn/sheet';
import IconButton from './IconButton.vue';

/**
 * The one side panel (edit a record, a menu sheet, a notification list): shadcn-vue's Sheet (Reka UI). `side` right (default) /
 * left / bottom; `size` sm 400, md 560 or lg 720 px from 768 px up; below 768 px it fills the screen (a bottom sheet fills the
 * width and caps its height). It slides in with the motion tokens (the panel-reveal recipe is for panels inside a card, not for a
 * sheet on the page edge). `role="dialog"` and `aria-modal`, named by its title; focus is trapped; Escape (only while the drawer
 * is the topmost modal: a confirm dialog opened over it takes the key alone) and a scrim click close it, and focus returns to the
 * opener. On open, focus goes to the first `[autofocus]` element, else to the title.
 * Slots: `meta` (chips under the title), `tabs` (fixed under the header), default (the scrolling body), `footer` (fixed,
 * e.g. a `SaveBar variant="footer"`).
 */
export type DrawerSide = 'right' | 'left' | 'bottom';
export type DrawerSize = 'sm' | 'md' | 'lg';
const props = withDefaults(
  defineProps<{ title: string; subtitle?: string; side?: DrawerSide; size?: DrawerSize }>(),
  { subtitle: undefined, side: 'right', size: 'md' },
);
const visible = defineModel<boolean>('visible', { required: true });
const emit = defineEmits<{ hide: [] }>();
const slots = useSlots();
const { t } = useI18n();
const body = useTemplateRef<HTMLElement>('body');
const heading = useTemplateRef<{ $el: HTMLElement }>('heading');

/** Written out in full (Tailwind reads class names from the source). shadcn caps a side sheet at 3/4 of the screen and 384 px; both are replaced. */
const WIDTHS: Record<'right' | 'left', Record<DrawerSize, string>> = {
  right: {
    sm: 'data-[side=right]:md:w-[25rem]',
    md: 'data-[side=right]:md:w-[35rem]',
    lg: 'data-[side=right]:md:w-[45rem]',
  },
  left: {
    sm: 'data-[side=left]:md:w-[25rem]',
    md: 'data-[side=left]:md:w-[35rem]',
    lg: 'data-[side=left]:md:w-[45rem]',
  },
};
const FILL: Record<'right' | 'left', string> = {
  right: 'data-[side=right]:w-full data-[side=right]:sm:max-w-none max-md:h-dvh',
  left: 'data-[side=left]:w-full data-[side=left]:sm:max-w-none max-md:h-dvh',
};
const BOTTOM = 'data-[side=bottom]:max-h-[85dvh] data-[side=bottom]:rounded-t-card';
const sideClass = computed(() =>
  props.side === 'bottom' ? BOTTOM : `${FILL[props.side]} ${WIDTHS[props.side][props.size]}`,
);
/** The slide uses the motion tokens (open 250 ms, close 150 ms, smooth-out) in place of shadcn's 200 ms ease-in-out. */
const MOTION =
  'gap-0 duration-(--duration-fast) ease-(--ease-smooth-out) data-closed:duration-(--duration-quick)';
/**
 * The content reveal (transitions.dev 18, a shorter run of the texts reveal; 07 panel reveal is for panels inside a region, so it
 * does not fit a sheet that already slides): header, tabs, body and footer rise in one after the other while the sheet settles.
 * It plays on open only and does not touch the slide.
 */
const REVEAL =
  't-stagger [--stagger-dur:var(--duration-medium)] [--stagger-distance:var(--distance-base)] [--stagger-blur:var(--blur-small)]';

function focusFirst(event: Event) {
  event.preventDefault();
  const field = body.value?.querySelector<HTMLElement>('[autofocus]');
  (field ?? heading.value?.$el)?.focus({ preventScroll: true });
}
</script>

<template>
  <Sheet v-model:open="visible">
    <SheetContent
      :side="side"
      :show-close-button="false"
      v-bind="subtitle ? {} : { 'aria-describedby': undefined }"
      :class="`${MOTION} ${REVEAL} ${sideClass} border-border-strong bg-card text-foreground`"
      @open-auto-focus="focusFirst"
      @close-auto-focus="emit('hide')"
    >
      <header class="flex shrink-0 items-start gap-3 border-b border-border px-5 pt-4 pb-3">
        <div class="min-w-0 flex-1">
          <SheetTitle
            ref="heading"
            tabindex="-1"
            class="m-0 truncate section-title focus-visible:outline-none"
          >
            {{ title }}
          </SheetTitle>
          <SheetDescription v-if="subtitle" class="m-0 truncate text-sm text-muted-foreground">{{
            subtitle
          }}</SheetDescription>
          <div v-if="slots.meta" class="mt-2 flex flex-wrap items-center gap-1.5">
            <slot name="meta" />
          </div>
        </div>
        <SheetClose as-child>
          <IconButton :label="t('common.close')">
            <X aria-hidden="true" />
          </IconButton>
        </SheetClose>
      </header>
      <div v-if="slots.tabs" class="shrink-0 border-b border-border px-5">
        <slot name="tabs" />
      </div>
      <div ref="body" class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
        <slot />
      </div>
      <footer
        v-if="slots.footer"
        class="flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <slot name="footer" />
      </footer>
    </SheetContent>
  </Sheet>
</template>
