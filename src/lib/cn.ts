import { createCn } from 'cn/config';

/**
 * Class merging for every component (`cn('px-2', cond && 'px-4')`): shadcn's `cn`, told about this project's own scales.
 * Without them it takes `text-meta` for a colour and drops it when a text colour follows, and keeps both of
 * `rounded-md rounded-control`. The bare import `'cn'` resolves to this file (alias in vite.config.ts and tsconfig.app.json),
 * so the generated components in `src/components/shadcn/` use it without being edited. A new step of a scale in
 * `src/theme/styles.css` goes here too.
 */
export const cn = createCn({
  extend: {
    theme: {
      text: [
        'tiny',
        'caption',
        'meta',
        'title',
        'subtitle',
        'section',
        'display',
        'page',
        'stat',
        'hero',
        'score',
      ],
      radius: ['control', 'cell', 'row', 'card', 'pill', 'skeleton'],
      shadow: ['float'],
    },
  },
});
