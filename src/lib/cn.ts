import { createCn } from 'cn/config';

/**
 * `cn` with this project's scales, without which it takes `text-meta` for a colour. The bare import
 * `'cn'` resolves here, also for shadcn components.
 * Add each new scale step of src/theme/styles.css here too.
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
