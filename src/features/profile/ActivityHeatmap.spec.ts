import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountComponent } from '@/test/mount';
import ActivityHeatmap from './ActivityHeatmap.vue';

const NOW = '2026-03-15T12:00:00Z'; // a Sunday: the first week starts 370 days earlier
const SINCE = '2025-03-15T12:00:00Z';

describe('activity heatmap', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(NOW) });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('draws only the days the answer covers fully, and counts what it draws', () => {
    const wrapper = mountComponent(ActivityHeatmap, {
      props: {
        activity: {
          since: SINCE,
          timezone: 'UTC',
          days: { '2025-03-15': 4, '2025-03-16': 2, '2026-03-15': 1 },
        },
      },
    });
    const titles = wrapper.findAll('title').map((title) => title.text());
    expect(titles[0]).toBe('2025-03-16: 2 bài nộp');
    expect(titles.at(-1)).toBe('2026-03-15: 1 bài nộp');
    expect(titles).toHaveLength(365);
    expect(wrapper.text()).toContain('3 bài nộp trong');
    expect(wrapper.findAll('svg[role="img"] text')[0]!.text()).toMatch(/3/);
  });
});
