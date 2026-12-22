import { QueryClient } from '@tanstack/vue-query';
import { defineComponent } from 'vue';
import { expect, it, vi } from 'vitest';
import type { LanguageAdmin } from '@/api/types/languages-admin';
import { fail, mockApi, ok } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import { META_KEYS } from '../catalogs/catalogs.queries';
import { emptyLanguageForm } from './language-form';
import { useLanguageForm } from './use-language-form';

it('refreshes the language lists of the problem forms after a save', async () => {
  const stored = {
    ...emptyLanguageForm(),
    id: 'l1',
    key: 'CPP20',
    name: 'C++20',
    commonName: 'C++',
    ace: 'c_cpp',
    pygments: 'cpp',
    extension: 'cpp',
    fileSizeLimit: 0,
  } as unknown as LanguageAdmin;
  mockApi({ 'GET /auth/me': fail(401, 'unauthorized'), 'PATCH /admin/languages/l1': ok(stored) });
  const invalidate = vi.spyOn(QueryClient.prototype, 'invalidateQueries');
  let language!: ReturnType<typeof useLanguageForm>;
  mountComponent(
    defineComponent({
      setup() {
        language = useLanguageForm(stored);
        return () => null;
      },
    }),
  );
  language.form.name = 'C++20 (GCC 14)';
  await language.submit();
  expect(language.errors.value).toEqual({});
  const refreshed = invalidate.mock.calls.map(
    ([filter]) => (filter as { queryKey?: unknown } | undefined)?.queryKey,
  );
  expect(refreshed).toEqual(expect.arrayContaining(META_KEYS));
});
