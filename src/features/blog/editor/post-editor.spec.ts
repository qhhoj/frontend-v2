import { flushPromises } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { expect, it, vi } from 'vitest';
import type { PostDetail } from '@/api/types/blog';
import { profile, signedIn } from '@/test/fixtures';
import { holdRequest } from '@/test/hold-request';
import { mockApi, ok, page } from '@/test/mock-api';
import type { MockHandler } from '@/test/mock-api';
import { mountApp } from '@/test/mount';

const post = (overrides: Partial<PostDetail> = {}): PostDetail => ({
  id: 'p1',
  slug: 'p1',
  title: 'Old title',
  content: 'Old text',
  contentHtml: '<p>Old text</p>',
  summary: null,
  summaryHtml: '',
  ogImage: '',
  publishOn: '2026-01-01T00:00:00.000Z',
  visible: false,
  sticky: false,
  globalPost: false,
  authors: [],
  organization: null,
  canEdit: true,
  canDelete: false,
  commentCount: 0,
  score: 0,
  viewerVote: 0,
  ...overrides,
});

/** The first visit of a page loads its chunk. */
const LAZY = { timeout: 10_000 };
vi.setConfig({ testTimeout: 20_000 });

const text = (wrapper: VueWrapper) => wrapper.get<HTMLTextAreaElement>('form textarea');
const title = (wrapper: VueWrapper) => wrapper.get<HTMLInputElement>('#post-title');
const press = async (wrapper: VueWrapper, name: string) => {
  await wrapper
    .findAll('button')
    .find((button) => button.text() === name)!
    .trigger('click');
};

const openEditor = async (url: string, routes: Record<string, MockHandler>) => {
  mockApi({
    'GET /auth/me': signedIn(),
    'GET /profile': ok(profile()),
    'GET /posts/compose-options': ok({
      canWritePersonal: true,
      minSolvedProblems: 10,
      organizations: [],
    }),
    'POST /comments/preview': ok({ bodyHtml: '' }),
    'GET /comments/pages/blog/p1': { status: 404, body: { error: { code: 'x', message: '' } } },
    'GET /posts': page([]),
    'GET /posts/drafts': page([]),
    'GET /home': { status: 404, body: { error: { code: 'x', message: '' } } },
    ...routes,
  });
  const app = await mountApp(url);
  await vi.waitFor(() => text(app.wrapper), LAZY);
  return app;
};

it('keeps the text typed while a draft is being saved', async () => {
  let stored = post();
  const { wrapper } = await openEditor('/blog/p1/edit', {
    'GET /posts/p1': () => ok(stored),
    'PATCH /posts/p1': (call) => ok((stored = { ...stored, ...(call.body as object) })),
  });
  const release = holdRequest('PATCH', '/posts/p1');
  await text(wrapper).setValue('New text');
  await press(wrapper, 'Lưu nháp');
  await text(wrapper).setValue('New text and more');
  release();
  await flushPromises();
  expect(text(wrapper).element.value).toBe('New text and more');
});

it('keeps the text typed while a new draft is being created', async () => {
  const saved = post({ title: 'T', content: 'One' });
  const { wrapper, router } = await openEditor('/blog/new', {
    'POST /posts': ok(saved),
    'GET /posts/p1': ok(saved),
  });
  const release = holdRequest('POST', '/posts');
  await title(wrapper).setValue('T');
  await text(wrapper).setValue('One');
  await press(wrapper, 'Lưu nháp');
  await text(wrapper).setValue('One and two');
  release();
  await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('post-edit'), LAZY);
  await flushPromises();
  expect(text(wrapper).element.value).toBe('One and two');
});

it('opens a published post, or stays when more was typed meanwhile', async () => {
  const live = post({ visible: true });
  const { wrapper, router } = await openEditor('/blog/p1/edit', {
    'GET /posts/p1': ok(live),
    'PATCH /posts/p1': (call) => ok({ ...live, ...(call.body as object) }),
  });
  const release = holdRequest('PATCH', '/posts/p1');
  await text(wrapper).setValue('New text');
  await wrapper.get('form:has(#post-title)').trigger('submit');
  await text(wrapper).setValue('New text and more');
  const push = vi.spyOn(router, 'push');
  release();
  await flushPromises();
  expect(push).not.toHaveBeenCalled();
  expect(text(wrapper).element.value).toBe('New text and more');
  await wrapper.get('form:has(#post-title)').trigger('submit');
  await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('post'), LAZY);
});

it('starts from the post as stored now, not from a copy read earlier', async () => {
  let stored = post();
  const { wrapper, router } = await openEditor('/blog/p1/edit', {
    'GET /posts/p1': () => ok(stored),
  });
  await router.push('/blog');
  await flushPromises();
  stored = post({ content: 'Text saved in another tab' });
  await router.push('/blog/p1/edit');
  await vi.waitFor(() => text(wrapper), LAZY);
  expect(text(wrapper).element.value).toBe('Text saved in another tab');
});
