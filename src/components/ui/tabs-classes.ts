import { cn } from 'cn';
import { tabsListVariants } from '@/components/shadcn/tabs';

/** The class recipes of `Tabs`, per look. `rail` is the pill row on a phone and a vertical side nav from `lg`. */
export type TabsVariant = 'pill' | 'underline' | 'rail';

/**
 * The frame carries shadcn's `group/tabs` and its orientation, which the trigger classes below key on. The pill look is shadcn's
 * TabsList (muted track, raised active trigger); `underline` is its `line` variant (a bar under the active trigger).
 */
export const TABS_FRAME: Record<TabsVariant, string> = {
  pill: 'group/tabs flex',
  underline: 'group/tabs relative flex items-end border-b border-border',
  rail: 'group/tabs flex lg:card-surface lg:w-60 lg:shrink-0 lg:rounded-card lg:p-2.5',
};

/**
 * The scroll frame. With the "⋯" menu the strip does not scroll by hand: a tab that does not fit is hidden whole and
 * listed in the menu. The pill strip's padding and negative margin leave room for the focus ring the frame would clip.
 */
export function tabsScroller(variant: TabsVariant, hasMenu: boolean): string {
  // `relative` makes the strip the tabs' offsetParent, so their offsetLeft is measured against its scroll position.
  const scroll = `relative ${hasMenu ? 'overflow-x-hidden' : 'overflow-x-auto'}`;
  if (variant === 'underline')
    return `${scroll} [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`;
  const frame = `-m-1 ${scroll} p-1`;
  return variant === 'rail' ? `${frame} lg:m-0 lg:overflow-visible lg:p-0` : frame;
}

/** shadcn's `tabsListVariants` (`default` = the muted track, `line` = no track), sized to the row and not to a fixed 36 px. */
const LIST: Record<TabsVariant, string> = {
  pill: cn(tabsListVariants({ variant: 'default' }), 'group-data-horizontal/tabs:h-auto min-w-max'),
  underline: cn(
    tabsListVariants({ variant: 'line' }),
    'group-data-horizontal/tabs:h-auto min-w-max p-0',
  ),
  rail: cn(
    tabsListVariants({ variant: 'default' }),
    'group-data-horizontal/tabs:h-auto min-w-max lg:h-auto lg:w-full lg:min-w-0 lg:flex-col lg:items-stretch lg:bg-transparent lg:p-0',
  ),
};
/** The list's `data-variant`, which the trigger classes key on (`group-data-[variant=line]/tabs-list`). */
export const TABS_LIST_VARIANT: Record<TabsVariant, 'default' | 'line'> = {
  pill: 'default',
  underline: 'line',
  rail: 'default',
};
export const tabsList = (variant: TabsVariant) => LIST[variant];

/**
 * With the menu the strip keeps room at its end for the "⋯" button (icon, "Thêm" and a 4 px gap, under 96 px), so the last tab
 * can scroll clear of it and the button's showing never changes a measured size. The room is padding of this wrapper around the
 * list, not of the list: the muted track belongs to the list and keeps hugging its tabs, with no empty grey end while all fit.
 */
const ROOM: Record<TabsVariant, string> = {
  pill: 'flex min-w-max',
  underline: 'flex min-w-max',
  rail: 'flex min-w-max lg:min-w-0',
};
const MENU_ROOM: Record<TabsVariant, string> = {
  pill: 'pe-24',
  underline: 'pe-24',
  rail: 'pe-24 lg:pe-0',
};

export const tabsRoom = (variant: TabsVariant, hasMenu: boolean) =>
  hasMenu ? cn(ROOM[variant], MENU_ROOM[variant]) : ROOM[variant];

/**
 * shadcn's `TabsTrigger` class string (src/components/shadcn/tabs/TabsTrigger.vue), for tabs that are links or that slide a pill:
 * the trigger there is a Reka button, a link tab cannot be one. Keep in step with that file when shadcn is upgraded.
 */
const TRIGGER_BASE =
  'gap-1.5 rounded-control border border-transparent px-2 py-1 text-sm font-medium [&_svg:not([class*=size-])]:size-4 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center whitespace-nowrap text-foreground/60 transition-colors group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 group-data-[variant=line]/tabs-list:bg-transparent after:absolute after:bg-primary after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5';

/**
 * The active look, written out once per state attribute: a button tab carries shadcn's `data-active`, a link tab the router's
 * `aria-current="page"`. Both are literal strings on purpose: Tailwind only generates the classes it can read in the source.
 */
const ACTIVE_BUTTON =
  'data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground group-data-[variant=line]/tabs-list:data-active:bg-transparent group-data-[variant=line]/tabs-list:data-active:shadow-none group-data-[variant=line]/tabs-list:data-active:after:opacity-100 dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent';
const ACTIVE_LINK =
  'aria-[current=page]:bg-background aria-[current=page]:text-foreground dark:aria-[current=page]:border-input dark:aria-[current=page]:bg-input/30 dark:aria-[current=page]:text-foreground group-data-[variant=line]/tabs-list:aria-[current=page]:bg-transparent group-data-[variant=line]/tabs-list:aria-[current=page]:shadow-none group-data-[variant=line]/tabs-list:aria-[current=page]:after:opacity-100 dark:group-data-[variant=line]/tabs-list:aria-[current=page]:border-transparent dark:group-data-[variant=line]/tabs-list:aria-[current=page]:bg-transparent';

/** Triggers size to their content (shadcn's own fill the list), at the control height. */
const SIZE = 'h-auto min-h-(--qh-control) flex-none px-3';

/** A sliding pill carries the active look itself; the trigger only changes its text. */
export const SLIDING_ACTIVE =
  'data-active:bg-transparent dark:data-active:border-transparent dark:data-active:bg-transparent';

/**
 * The underline variant slides its own bar (`t-tabs-bar`), so the active trigger's `after` underline stays hidden: written out in
 * full, and last in `tabClass` so it wins over the active look above it.
 */
export const SLIDING_BAR_ACTIVE =
  'group-data-[variant=line]/tabs-list:data-active:after:opacity-0 group-data-[variant=line]/tabs-list:aria-[current=page]:after:opacity-0';

/** The sliding bar: the primary colour, 2 px (its height is in the recipe CSS). */
export const BAR_CLASS = 'bg-primary';

/** The sliding pill: the active trigger's look (raised on the muted track), as its own element. */
export const PILL_CLASS =
  'rounded-control border border-border bg-background dark:border-input dark:bg-input/30';

const VARIANT_EXTRA: Record<TabsVariant, string> = {
  pill: '',
  underline:
    '-mb-px min-h-(--qh-control-sm) rounded-b-none group-data-horizontal/tabs:after:-bottom-px focus-visible:-outline-offset-2',
  rail: 'lg:flex-1 lg:justify-start',
};

/** One tab's classes: shadcn's trigger look, `link` for a router link, `sliding` when a pill slides under the tabs instead. */
export function tabClass(
  variant: TabsVariant,
  link: boolean,
  sliding: boolean,
  bar = false,
): string {
  return cn(
    TRIGGER_BASE,
    link ? ACTIVE_LINK : ACTIVE_BUTTON,
    SIZE,
    VARIANT_EXTRA[variant],
    sliding && SLIDING_ACTIVE,
    bar && SLIDING_BAR_ACTIVE,
    't-tab',
  );
}

/** The "⋯" button sits over the strip's right end: on the underline's baseline, or centred on the pill row. */
export const MORE_CLASS: Record<TabsVariant, string> = {
  pill: 'absolute top-1/2 right-0 -translate-y-1/2',
  underline: 'absolute right-0 bottom-1',
  rail: 'absolute top-1/2 right-0 -translate-y-1/2',
};
