import { inject, useAttrs } from 'vue';
import type { ComputedRef, InjectionKey } from 'vue';
import { computed } from 'vue';

/** What a `FormField` hands its control: the input id, the ids that describe it, and `'true'` while it shows an error. */
export interface FieldControl {
  id: string;
  describedBy: string | undefined;
  invalid: 'true' | undefined;
}

export const FIELD_CONTROL: InjectionKey<ComputedRef<FieldControl>> = Symbol('field-control');

/** The enclosing `FormField`'s control attributes, or none outside a field. */
export const useFieldControl = () => inject(FIELD_CONTROL, undefined);

/**
 * The id and ARIA wiring of a control: the enclosing `FormField`'s, else what the caller passed as attributes. For a part with
 * `inheritAttrs: false`, to bind after its other attributes.
 */
export function useControlWiring() {
  const field = useFieldControl();
  const attrs = useAttrs();
  return computed(() => ({
    id: field?.value.id ?? (attrs.id as string | undefined),
    'aria-describedby':
      field?.value.describedBy ?? (attrs['aria-describedby'] as string | undefined),
    'aria-invalid': field?.value.invalid ?? (attrs['aria-invalid'] as 'true' | undefined),
  }));
}

/** A disabled control wears the muted pair (shadcn's 50 % opacity is switched off) and shows the not-allowed cursor. */
const DISABLED_PAIR =
  'disabled:pointer-events-auto disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground disabled:[opacity:1]!';

/** What the kit adds to shadcn's `Input`: a control tall (36 px, 32 in admin, 44 on touch) and the disabled pair. */
export const CONTROL_CLASSES = `h-auto min-h-(--qh-control) ${DISABLED_PAIR}`;

/** The same for shadcn's `Textarea`: at least a control tall, and `rows` still counts (shadcn's auto-sizing is off). */
export const TEXTAREA_CLASSES = `min-h-(--qh-control) field-sizing-fixed ${DISABLED_PAIR}`;

/** The frame of an `InputGroup` (a text box with a prefix, a suffix or a button): a control tall, muted while its input is disabled. */
export const GROUP_CLASSES =
  'h-auto min-h-(--qh-control) has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed has-[[data-slot=input-group-control]:disabled]:border-border has-[[data-slot=input-group-control]:disabled]:bg-muted has-[[data-slot=input-group-control]:disabled]:text-muted-foreground';

/** The input inside an `InputGroup`: fills the frame's height, so the whole frame is the click target; the disabled pair as above. */
export const GROUP_INPUT_CLASSES = `h-auto self-stretch disabled:pointer-events-auto disabled:cursor-not-allowed disabled:text-muted-foreground disabled:[opacity:1]!`;

/**
 * shadcn's `Input` look as one class string, for the raw `<input>`, `<select>` and `<textarea>` of old call sites
 * (`INPUT` in `features/admin/ui/controls.ts`): border, shadow, focus and invalid ring, as in `components/shadcn/input`.
 */
export const INPUT_LOOK = `min-h-(--qh-control) w-full min-w-0 rounded-cell border border-input bg-transparent px-2.5 text-foreground shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 ${DISABLED_PAIR}`;
