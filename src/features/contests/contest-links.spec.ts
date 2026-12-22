import { afterEach, expect, it } from 'vitest';
import type { VueWrapper } from '@vue/test-utils';
import { contestDetail, contestProblem, problemMeta, signedOut } from '@/test/fixtures';
import { mockApi, ok, page } from '@/test/mock-api';
import { mountApp } from '@/test/mount';

let app: VueWrapper | undefined;
afterEach(() => app?.unmount());

const contest = contestDetail({
  phase: 'ended',
  frozenLastMinutes: 0,
  problems: [contestProblem({ code: 'tong', label: 'A' })],
});

it('opens the problem inside its contest from an empty contest submission list', async () => {
  mockApi({
    'GET /auth/me': signedOut,
    'GET /contests/r42': ok(contest),
    'GET /contests/r42/submissions': page([], { page: 1, pageSize: 50, total: 0 }),
    'GET /contests/r42/announcements': page([]),
    'GET /problems/meta': ok(problemMeta()),
  });
  app = (await mountApp('/contests/r42/submissions')).wrapper;
  await expect
    .poll(() => app!.findAll('main a').map((link) => link.attributes('href')))
    .toContain('/problems/tong?contest=r42');
});

it('opens the first page of announcements for a page number that is not one', async () => {
  const calls = mockApi({
    'GET /auth/me': signedOut,
    'GET /contests/r42': ok(contest),
    'GET /contests/r42/announcements': page([]),
  });
  app = (await mountApp('/contests/r42/announcements?page=1.5')).wrapper;
  const pages = calls
    .filter((call) => call.path.endsWith('/announcements'))
    .map((call) => call.query.get('page'));
  expect(new Set(pages)).toEqual(new Set(['1']));
});
