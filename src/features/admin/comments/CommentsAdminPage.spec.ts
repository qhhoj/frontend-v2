import { flushPromises } from '@vue/test-utils';
import { expect, it } from 'vitest';
import { signedIn } from '@/test/fixtures';
import { mockApi, page } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import CommentReportsPage from './CommentReportsPage.vue';
import CommentsAdminPage from './CommentsAdminPage.vue';

const SUPERUSER = signedIn({ user: { ...signedIn().body.data.user, isSuperuser: true } });
const row = (id: string, deleted = false) => ({
  comment: { id, author: null, excerpt: id, hidden: false, deleted },
  page: { type: 'blog', key: '1', title: 'Post' },
  createdAt: '2026-01-01T00:00:00.000Z',
  hiddenBy: null,
  lastReportedAt: '2026-01-01T00:00:00.000Z',
  lastSettledAt: null,
  reporterCount: 1,
  reports: [],
});
const buttonsNamed = (name: string) => (button: { text: () => string }) => button.text() === name;

it('sends no bulk change when only deleted comments are ticked', async () => {
  const calls = mockApi({
    'GET /auth/me': SUPERUSER,
    'GET /admin/comments': page([row('a', true)]),
  });
  const wrapper = mountComponent(CommentsAdminPage);
  await flushPromises();
  await wrapper
    .get('[data-comment=a] input[type=checkbox], [data-comment=a] [role=checkbox]')
    .trigger('click');
  await flushPromises();
  const hide = wrapper.findAll('button').find(buttonsNamed('Ẩn mục đã chọn'))!;
  await hide.trigger('click');
  await flushPromises();
  expect(hide.attributes('aria-disabled')).toBe('true');
  expect(calls.filter((call) => call.method === 'POST')).toEqual([]);
});

it('blocks the other reports while one comment is being hidden', async () => {
  let otherWhileHiding: string | undefined;
  mockApi({
    'GET /auth/me': SUPERUSER,
    'GET /comments/reports': page([row('a'), row('b')]),
    'POST /comments/a/hidden': { status: 204 },
    'POST /comments/a/reports/settle': () => {
      otherWhileHiding = wrapper.get('[data-comment=b] button[aria-disabled]').text();
      return { status: 204 };
    },
  });
  const wrapper = mountComponent(CommentReportsPage);
  await flushPromises();
  const hides = wrapper.findAll('button').filter(buttonsNamed('Ẩn và xử lý'));
  await hides[0]!.trigger('click');
  await flushPromises();
  expect(otherWhileHiding).toBe('Ẩn và xử lý');
});
