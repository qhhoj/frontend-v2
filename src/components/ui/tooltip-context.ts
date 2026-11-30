import type { InjectionKey } from 'vue';

/** Set by `TooltipProvider` (mounted once in the app root): a `Tooltip` without it renders its trigger alone, so a part tested or shown outside the app needs no set-up. */
export const TOOLTIP_PROVIDED: InjectionKey<boolean> = Symbol('qh-tooltip-provided');
