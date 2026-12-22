import { useQueryClient } from '@tanstack/vue-query';
import type { QueryClient } from '@tanstack/vue-query';
import { flushPromises } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { beforeEach, expect, it, vi } from 'vitest';
import type { Comment, CommentThreadPage } from '@/api/types/comments';
import { useSessionStore } from '@/stores/session.store';
import { sessionUser, signedIn } from '@/test/fixtures';
import { holdRequest } from '@/test/hold-request';
import { mockApi, ok } from '@/test/mock-api';
import type { MockHandler } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import CommentsSection from './CommentsSection.vue';

const PAGE = 'GET /comments/pages/problem/aplusb';
const SEND = 'POST /comments/pages/problem/aplusb';
const viewer = sessionUser();
const author = (id: string) => ({ id, username: `u-${id}`, displayName: '', rating: null });

const comment = (id: string, overrides: Partial<Comment> = {}): Comment =>
  ({
    id,
    author: author('other'),
    body: `body ${id}`,
    bodyHtml: `<p>body ${id}</p>`,
    canDelete: false,
    canEdit: false,
    collapsed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    deleted: false,
    depth: 0,
    hidden: false,
    hiddenBy: null,
    number: null,
    parentId: null,
    revisions: 0,
    score: 3,
    viewerVote: 0,
    ...overrides,
  }) as Comment;

const threadPage = (comments: Comment[], overrides: Partial<CommentThreadPage> = {}) =>
  ({
    canComment: true,
    comments,
    locked: false,
    pageLocked: false,
    page: { type: 'problem', key: 'aplusb' },
    pagination: { page: 1, pageSize: 20, total: comments.length },
    postBlock: null,
    truncatedThreads: [],
    ...overrides,
  }) as CommentThreadPage;

const isShown = ref(true);
let queryClient: QueryClient;
const Host = defineComponent(() => {
  queryClient = useQueryClient();
  return () => (isShown.value ? h(CommentsSection, { type: 'problem', pageKey: 'aplusb' }) : null);
});

async function open(routes: Record<string, MockHandler>, url = '/') {
  const calls = mockApi({ 'GET /auth/me': signedIn(), ...routes });
  const wrapper = mountComponent(Host);
  useSessionStore().user = viewer;
  const router = wrapper.vm.$router;
  await router.push(url);
  await flushPromises();
  return { calls, wrapper, router };
}
const composerText = (wrapper: VueWrapper) =>
  wrapper.get<HTMLTextAreaElement>('form[aria-label] textarea');

beforeEach(() => {
  isShown.value = true;
  vi.mocked(Element.prototype.scrollIntoView).mockClear();
});

it('scrolls to a linked comment once, not again when the list is read again', async () => {
  const { calls } = await open(
    {
      [PAGE]: () => ok(threadPage([comment('a'), comment('b')])),
      [SEND]: ok(comment('c', { author: author(viewer.id) })),
    },
    '/#comment-b',
  );
  expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(1);
  const before = calls.length;
  await queryClient.invalidateQueries();
  await flushPromises();
  expect(calls.length).toBeGreaterThan(before);
  expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(1);
});

it('keeps what is typed while a comment is being sent', async () => {
  const { wrapper } = await open({
    [PAGE]: ok(threadPage([comment('a')])),
    [SEND]: ok(comment('a')),
  });
  const release = holdRequest('POST', '/comments/pages/');
  await composerText(wrapper).setValue('first');
  await wrapper.get('form').trigger('submit');
  await composerText(wrapper).setValue('first, then more');
  release();
  await flushPromises();
  expect(composerText(wrapper).element.value).toBe('first, then more');
});

it('empties the box after a comment is sent', async () => {
  const { wrapper } = await open({
    [PAGE]: ok(threadPage([comment('a')])),
    [SEND]: ok(comment('a')),
  });
  await composerText(wrapper).setValue('first');
  await wrapper.get('form').trigger('submit');
  await flushPromises();
  expect(composerText(wrapper).element.value).toBe('');
});

it('keeps the edit form open when more is typed while the edit is being saved', async () => {
  const own = comment('a', { author: author(viewer.id), canEdit: true });
  const { wrapper } = await open({
    [PAGE]: ok(threadPage([own])),
    'PATCH /comments/a': ok(own),
  });
  wrapper.findComponent({ name: 'CommentItem' }).vm.$emit('edit');
  await nextTick();
  const release = holdRequest('PATCH', '/comments/a');
  await composerText(wrapper).setValue('new text');
  await wrapper.get('form').trigger('submit');
  await composerText(wrapper).setValue('new text and more');
  release();
  await flushPromises();
  expect(composerText(wrapper).element.value).toBe('new text and more');
});

it('shows the new score when the comments are opened again after a vote', async () => {
  const { wrapper } = await open({
    [PAGE]: ok(threadPage([comment('a')])),
    'PUT /comments/a/vote': ok({ score: 4, viewerVote: 1 }),
  });
  await wrapper.get('button.t-like').trigger('click');
  await flushPromises();
  isShown.value = false;
  await nextTick();
  isShown.value = true;
  await nextTick();
  expect(wrapper.get('[data-testid="vote-score"]').text()).toBe('4');
});

it('goes to the page that holds the comment just sent', async () => {
  const sent = comment('new', { author: author(viewer.id) });
  const { wrapper, router } = await open(
    {
      [PAGE]: (call) => {
        const number = Number(call.query.get('page'));
        return ok(
          threadPage([number === 1 ? sent : comment('old')], {
            pagination: { page: number, pageSize: 20, total: 40 },
          }),
        );
      },
      [SEND]: ok(sent),
      'GET /comments/new/location': ok({
        page: { type: 'problem', key: 'aplusb' },
        pageNumber: 1,
      }),
    },
    '/?commentPage=2',
  );
  await composerText(wrapper).setValue('hello');
  await wrapper.get('form').trigger('submit');
  await vi.waitFor(() => expect(router.currentRoute.value.query.commentPage).toBeUndefined());
  await flushPromises();
  expect(wrapper.text()).toContain('body new');
  expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(1);
});

it('says a reply was sent when its long thread does not show it', async () => {
  const { wrapper } = await open({
    [PAGE]: ok(threadPage([comment('a')], { truncatedThreads: ['a'] })),
    [SEND]: ok(comment('late', { parentId: 'a' })),
  });
  wrapper.findComponent({ name: 'CommentItem' }).vm.$emit('reply');
  await composerText(wrapper).setValue('hello');
  await wrapper.get('form').trigger('submit');
  await flushPromises();
  expect(wrapper.text()).toContain('Đã gửi phản hồi của bạn.');
});
