import { useQueryClient } from '@tanstack/vue-query';
import type { QueryClient } from '@tanstack/vue-query';
import { flushPromises } from '@vue/test-utils';
import { defineComponent } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import { signedIn } from '@/test/fixtures';
import type { ApiCall, MockHandler } from '@/test/mock-api';
import { fail, mockApi, ok, page as listOf } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import { useFlatpageEditor } from './use-flatpage-editor';

const PAGE = {
  id: 'page-1',
  url: '/about',
  title: 'About',
  content: 'First text',
  contentHtml: '<p>First text</p>',
  registrationRequired: false,
};
const OTHER = { ...PAGE, id: 'page-2', url: '/rules', title: 'Rules' };

async function openEditor(pageId: string | null, routes: Record<string, MockHandler>) {
  const calls = mockApi({ 'GET /auth/me': signedIn(), ...routes });
  let editor!: ReturnType<typeof useFlatpageEditor>;
  let queryClient!: QueryClient;
  const onCreated = vi.fn();
  const onDeleted = vi.fn();
  const Host = defineComponent({
    props: { pageId: { type: String, default: null } },
    setup(props) {
      queryClient = useQueryClient();
      editor = useFlatpageEditor({ pageId: () => props.pageId, onCreated, onDeleted });
      return () => null;
    },
  });
  const wrapper = mountComponent(Host, { props: { pageId } });
  await flushPromises();
  const sent = (method: string) => calls.filter((call) => call.method === method);
  return { editor, queryClient, wrapper, sent, onCreated, onDeleted };
}

/** A PATCH answer: the stored page with the sent fields. */
const patched = (call: ApiCall) => ok({ ...PAGE, ...(call.body as object) });

describe('a page someone else changes while it is edited', () => {
  it('sends only the fields edited here', async () => {
    let stored = PAGE;
    const { editor, queryClient, sent } = await openEditor('page-1', {
      'GET /admin/site/pages/page-1': () => ok(stored),
      'PATCH /admin/site/pages/page-1': patched,
    });
    editor.form.title = 'About us';
    stored = { ...PAGE, content: 'Their text' };
    await queryClient.refetchQueries({ queryKey: ['admin', 'flatpage'] });
    await flushPromises();
    expect(editor.dirtyCount.value).toBe(1);
    editor.save();
    await flushPromises();
    expect(sent('PATCH').map((call) => call.body)).toEqual([{ title: 'About us' }]);
  });
});

describe('text typed while a save runs', () => {
  it('stays, unsaved, after an edit', async () => {
    const { editor } = await openEditor('page-1', {
      'GET /admin/site/pages/page-1': ok(PAGE),
      'PATCH /admin/site/pages/page-1': patched,
    });
    editor.form.title = 'About us';
    editor.save();
    editor.form.content = 'Typed since';
    await flushPromises();
    expect({ ...editor.form }).toMatchObject({ title: 'About us', content: 'Typed since' });
    expect(editor.dirtyCount.value).toBe(1);
  });

  it('stays after a create, and the next save updates the created page', async () => {
    const { editor, wrapper, sent, onCreated } = await openEditor(null, {
      'POST /admin/site/pages': ok(PAGE),
      'GET /admin/site/pages/page-1': ok(PAGE),
      'PATCH /admin/site/pages/page-1': patched,
    });
    Object.assign(editor.form, { url: '/about', title: 'About', content: 'First text' });
    editor.save();
    editor.form.content = 'Typed since';
    await flushPromises();
    expect(onCreated).toHaveBeenCalledWith('page-1');
    await wrapper.setProps({ pageId: 'page-1' });
    await flushPromises();
    expect(editor.form.content).toBe('Typed since');
    editor.save();
    await flushPromises();
    expect(sent('POST')).toHaveLength(1);
    expect(sent('PATCH').map((call) => call.body)).toEqual([{ content: 'Typed since' }]);
  });
});

it('leaves a refused save and a refused delete on their own page', async () => {
  const { editor, wrapper } = await openEditor('page-1', {
    'GET /admin/site/pages/page-1': ok(PAGE),
    'GET /admin/site/pages/page-2': ok(OTHER),
    'PATCH /admin/site/pages/page-1': fail(500, 'internal'),
    'DELETE /admin/site/pages/page-1': fail(500, 'internal'),
  });
  editor.form.title = 'About us';
  editor.save();
  await editor.remover.run('page-1');
  await flushPromises();
  await wrapper.setProps({ pageId: 'page-2' });
  await flushPromises();
  expect(editor.form.title).toBe('Rules');
  expect(editor.writer.failure.value).toBeNull();
  expect(editor.remover.failure.value).toBeNull();
});

it('refreshes the deleted list and leaves nothing to save after a delete', async () => {
  const { editor, queryClient, onDeleted } = await openEditor('page-1', {
    'GET /admin/site/pages/page-1': ok(PAGE),
    'DELETE /admin/site/pages/page-1': { status: 204 },
  });
  const deletedList = ['admin', 'flatpages-deleted', 1, 'viewer'];
  queryClient.setQueryData(deletedList, listOf([]).body);
  editor.form.title = 'About us';
  onDeleted.mockImplementation(() => expect(editor.dirtyCount.value).toBe(0));
  await editor.remover.run('page-1');
  expect(onDeleted).toHaveBeenCalledOnce();
  expect(queryClient.getQueryState(deletedList)?.isInvalidated).toBe(true);
});
