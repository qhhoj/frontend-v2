import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { VueWrapper } from '@vue/test-utils';
import type { ContestDetail, ContestPhase, Ranking } from '@/api/types/contests';
import { contestDetail, contestItem, rankingRow, signedOut } from '@/test/fixtures';
import { mockApi, ok, page } from '@/test/mock-api';
import { mountApp } from '@/test/mount';

const START = Date.parse('2026-10-08T08:00:00Z');
const END = Date.parse('2026-10-08T11:00:00Z');
const MINUTE_MS = 60_000;
const times = { startTime: new Date(START).toISOString(), endTime: new Date(END).toISOString() };
const contest = (overrides: Partial<ContestDetail> = {}) =>
  contestDetail({ ...times, frozenLastMinutes: 0, problems: [], ...overrides });
const board = (score: number, frozen = false): Ranking => ({
  frozen,
  problems: [],
  rows: [rankingRow(1, 'part-1', 'user_01', score, 0, {})],
});

let app: VueWrapper | undefined;
const open = async (path: string) => {
  app = (await mountApp(path)).wrapper;
  await vi.advanceTimersByTimeAsync(50);
  return app;
};
const startAt = (now: number) => vi.useFakeTimers({ now });
beforeEach(() => void (app = undefined));
afterEach(() => {
  app?.unmount();
  vi.useRealTimers();
});

describe('the scoreboard at the end of the contest', () => {
  it('leaves "running" although the server still says so at the last second', async () => {
    startAt(END - 5000);
    let phase: ContestPhase = 'running';
    mockApi({
      'GET /auth/me': signedOut,
      'GET /contests/r42': () => ok(contest({ phase })),
      'GET /contests/r42/announcements': page([]),
      'GET /contests/r42/ranking': ok(board(100)),
    });
    const wrapper = await open('/contests/r42/ranking');
    expect(wrapper.find('[role="timer"]').exists()).toBe(true);
    await vi.advanceTimersByTimeAsync(5200);
    phase = 'ended';
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.find('[data-testid="ranking-status"] [role="timer"]').exists()).toBe(false);
  });

  it('takes in a verdict that arrives after the end, then stops asking', async () => {
    startAt(END + 1000);
    let score = 100;
    const calls = mockApi({
      'GET /auth/me': signedOut,
      'GET /contests/r42': ok(contest({ phase: 'ended' })),
      'GET /contests/r42/announcements': page([]),
      'GET /contests/r42/ranking': () => ok(board(score)),
    });
    const boardReads = () => calls.filter((call) => call.path.endsWith('/ranking')).length;
    const wrapper = await open('/contests/r42/ranking');
    score = 277;
    await vi.advanceTimersByTimeAsync(2 * MINUTE_MS);
    expect(wrapper.text()).toContain('277');
    await vi.advanceTimersByTimeAsync(15 * MINUTE_MS);
    const readsOnceSettled = boardReads();
    await vi.advanceTimersByTimeAsync(30 * MINUTE_MS);
    expect(boardReads()).toBe(readsOnceSettled);
  });

  it('shows a public board that is unfrozen half an hour later', async () => {
    startAt(END - MINUTE_MS);
    let ranking = board(100, true);
    mockApi({
      'GET /auth/me': signedOut,
      'GET /public-rankings/tok': () =>
        ok({
          contest: {
            name: 'Vòng 42',
            formatName: 'icpc',
            formatConfig: {},
            pointsPrecision: 0,
            ...times,
          },
          ranking,
        }),
    });
    const wrapper = await open('/public-rankings/tok');
    await vi.advanceTimersByTimeAsync(30 * MINUTE_MS);
    ranking = board(277);
    await vi.advanceTimersByTimeAsync(2 * MINUTE_MS);
    expect(wrapper.text()).toContain('277');
  });
});

describe('the contest list while it stays open', () => {
  it('moves a contest from upcoming to running when it starts, even if the server is late', async () => {
    startAt(START - 5000);
    let hasStarted = false;
    const item = (phase: ContestPhase) => page([contestItem({ ...times, phase })], { total: 1 });
    const none = page([], { total: 0 });
    mockApi({
      'GET /auth/me': signedOut,
      'GET /contest-tags': page([]),
      'GET /contests': ({ query }) => {
        const phase = query.get('phase');
        if (phase === 'upcoming') return hasStarted ? none : item('upcoming');
        return phase === 'running' && hasStarted ? item('running') : none;
      },
    });
    const wrapper = await open('/contests');
    const upcoming = () => wrapper.findAll('[data-testid="upcoming-contest"]');
    expect(upcoming()).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(5500);
    expect(upcoming()).toHaveLength(0);
    hasStarted = true;
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.find('[data-testid="running-contest"]').exists()).toBe(true);
  });
});
