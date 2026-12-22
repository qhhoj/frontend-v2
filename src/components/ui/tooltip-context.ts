import type { InjectionKey } from 'vue';

/** Set by `TooltipProvider`: a button outside the app root shows no tooltip, so a test needs no set-up. */
export const TOOLTIP_PROVIDED: InjectionKey<boolean> = Symbol('qh-tooltip-provided');
