export type ModalSize = 'sm' | 'md' | 'lg';

const WIDTHS: Record<ModalSize, string> = { sm: '30rem', md: '40rem', lg: '47.5rem' };

/**
 * The width classes of a dialog (Modal, ConfirmDialog): sm 480, md 640, lg 760 px, never wider than the viewport minus 2 rem
 * (shadcn's own caps are replaced, since tailwind-merge only drops a cap of the same variant). Without a size the dialog keeps
 * shadcn's 448 px. `lg` fills the screen below 640 px; sm and md stay a centred card. `prefix` is the variant shadcn's content
 * wears for its width (AlertDialog: `data-[size=default]:`).
 */
export function dialogWidthClass(size: ModalSize | undefined, prefix = ''): string {
  const margin = `${prefix}max-w-[calc(100%-2rem)]`;
  if (!size) return `${margin} ${prefix}sm:max-w-md`;
  const width = `${margin} ${prefix}sm:w-[${WIDTHS[size]}] ${prefix}sm:max-w-[calc(100%-2rem)]`;
  if (size !== 'lg') return width;
  const full = [
    'h-dvh',
    'max-h-dvh',
    'w-screen',
    'max-w-none',
    'rounded-none',
    'ring-0',
    'top-0',
    'left-0',
    'translate-x-0',
    'translate-y-0',
  ];
  return `${width} ${full.map((name) => `${prefix}max-sm:${name}`).join(' ')}`;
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
