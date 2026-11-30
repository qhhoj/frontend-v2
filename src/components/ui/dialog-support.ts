export type ModalSize = 'sm' | 'md' | 'lg';

/*
 * Every class is written out in full: Tailwind generates only the class names it can read in the source, so a name built from a
 * template string (a width or a variant prefix) is never emitted and the dialog silently loses it.
 */
const FULL_SCREEN_PLAIN =
  'max-sm:h-dvh max-sm:max-h-dvh max-sm:w-screen max-sm:max-w-none max-sm:rounded-none max-sm:ring-0 max-sm:top-0 max-sm:left-0 max-sm:translate-x-0 max-sm:translate-y-0';
const FULL_SCREEN_ALERT =
  'data-[size=default]:max-sm:h-dvh data-[size=default]:max-sm:max-h-dvh data-[size=default]:max-sm:w-screen data-[size=default]:max-sm:max-w-none data-[size=default]:max-sm:rounded-none data-[size=default]:max-sm:ring-0 data-[size=default]:max-sm:top-0 data-[size=default]:max-sm:left-0 data-[size=default]:max-sm:translate-x-0 data-[size=default]:max-sm:translate-y-0';
const CLASSES = {
  plain: {
    none: 'max-w-[calc(100%-2rem)] sm:max-w-md',
    sm: 'max-w-[calc(100%-2rem)] sm:w-[30rem] sm:max-w-[calc(100%-2rem)]',
    md: 'max-w-[calc(100%-2rem)] sm:w-[40rem] sm:max-w-[calc(100%-2rem)]',
    lg: 'max-w-[calc(100%-2rem)] sm:w-[47.5rem] sm:max-w-[calc(100%-2rem)] ' + FULL_SCREEN_PLAIN,
  },
  alert: {
    none: 'data-[size=default]:max-w-[calc(100%-2rem)] data-[size=default]:sm:max-w-md',
    sm: 'data-[size=default]:max-w-[calc(100%-2rem)] data-[size=default]:sm:w-[30rem] data-[size=default]:sm:max-w-[calc(100%-2rem)]',
    md: 'data-[size=default]:max-w-[calc(100%-2rem)] data-[size=default]:sm:w-[40rem] data-[size=default]:sm:max-w-[calc(100%-2rem)]',
    lg:
      'data-[size=default]:max-w-[calc(100%-2rem)] data-[size=default]:sm:w-[47.5rem] data-[size=default]:sm:max-w-[calc(100%-2rem)] ' +
      FULL_SCREEN_ALERT,
  },
} as const;

/**
 * The width classes of a dialog (Modal, ConfirmDialog): sm 480, md 640, lg 760 px, never wider than the viewport minus 2 rem
 * (shadcn's own caps are replaced, since tailwind-merge only drops a cap of the same variant). Without a size the dialog keeps
 * shadcn's 448 px. `lg` fills the screen below 640 px; sm and md stay a centred card. `alert` is AlertDialog, whose content
 * wears its width under the `data-[size=default]:` variant.
 */
export function dialogWidthClass(size: ModalSize | undefined, alert = false): string {
  return CLASSES[alert ? 'alert' : 'plain'][size ?? 'none'];
}

/** Fields first (or an `[autofocus]` element), then the footer's first enabled button (Cancel on a confirm). */
const FIRST_FIELD = '[autofocus], input:not([type=hidden]):not(:disabled), select, textarea';
const FIRST_FOOTER_BUTTON = 'button:not(:disabled):not([aria-disabled=true])';

/**
 * The open-auto-focus handler of a dialog: focus starts on the first field of the body (`[data-dialog-body]`), else on the first
 * enabled footer button (`[data-dialog-footer]`), never on the close button. With neither, Reka's own first focusable runs.
 * A plain `focus()`, so a mouse- or touch-opened dialog shows no focus ring (`:focus-visible` decides).
 */
export function focusFirstControl(event: Event) {
  const content = event.target as HTMLElement | null;
  const target =
    content?.querySelector<HTMLElement>(`[data-dialog-body] :is(${FIRST_FIELD})`) ??
    content?.querySelector<HTMLElement>(`[data-dialog-footer] ${FIRST_FOOTER_BUTTON}`);
  if (!target) return;
  event.preventDefault();
  target.focus({ preventScroll: true });
}
