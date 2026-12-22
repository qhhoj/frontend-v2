import { flushPromises } from '@vue/test-utils';
import { defineComponent } from 'vue';
import { expect, it } from 'vitest';
import { signedIn } from '@/test/fixtures';
import { holdRequest } from '@/test/hold-request';
import { mockApi, ok } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import { useOrganizationEditor } from './use-organization-editor';

const stored = {
  slug: 'hcmus',
  name: 'HCMUS',
  shortName: 'US',
  about: 'Old text',
  logoOverrideImage: '',
  admins: [],
  slots: null,
  isOpen: true,
  isUnlisted: false,
  viewer: { canAdminister: true },
};

it('keeps what is typed while a save is running, and sends it with the next save', async () => {
  let row: object = stored;
  const calls = mockApi({
    'GET /auth/me': signedIn(),
    'GET /organizations/hcmus': () => ok(row),
    'PATCH /organizations/hcmus': (call) => ok((row = { ...row, ...(call.body as object) })),
  });
  let editor!: ReturnType<typeof useOrganizationEditor>;
  mountComponent(
    defineComponent(() => {
      editor = useOrganizationEditor(
        () => 'hcmus',
        () => {},
      );
      return () => null;
    }),
  );
  await flushPromises();
  const release = holdRequest('PATCH', '/organizations/hcmus');
  editor.form.name = 'HCMUS 2';
  const saving = editor.save();
  editor.form.about = 'Typed during the save';
  await release();
  await saving;
  expect(editor.form).toMatchObject({ name: 'HCMUS 2', about: 'Typed during the save' });
  expect(editor.dirtyCount.value).toBe(1);

  await editor.save();
  const sent = calls.filter((call) => call.method === 'PATCH').map((call) => call.body);
  expect(sent).toEqual([{ name: 'HCMUS 2' }, { about: 'Typed during the save' }]);
  expect(editor.dirtyCount.value).toBe(0);
});
