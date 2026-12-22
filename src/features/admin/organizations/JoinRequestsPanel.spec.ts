import { flushPromises } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { useRouter } from 'vue-router';
import type { Router } from 'vue-router';
import { expect, it } from 'vitest';
import { signedIn } from '@/test/fixtures';
import { mockApi, ok, page } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import JoinRequestsPanel from './JoinRequestsPanel.vue';

it('opens another state on its first page', async () => {
  const calls = mockApi({
    'GET /auth/me': signedIn(),
    'GET /organizations/hcmus': ok({ slug: 'hcmus', slots: null, memberCount: 1, admins: [] }),
    'GET /organizations/hcmus/requests': page([]),
  });
  let router!: Router;
  const Host = defineComponent(() => {
    router = useRouter();
    return () => h(JoinRequestsPanel, { slug: 'hcmus' });
  });
  const wrapper = mountComponent(Host);
  await router.push({ query: { org: 'hcmus', requests: '3' } });
  await flushPromises();
  const accepted = wrapper
    .findAll('button, [role=tab], [role=radio]')
    .find((tab) => tab.text() === 'Đã chấp nhận')!;
  await accepted.trigger('click');
  await flushPromises();
  const asked = calls.filter((call) => call.query.get('state') === 'A');
  expect(asked.map((call) => call.query.get('page') ?? '1')).toEqual(['1']);
  expect(router.currentRoute.value.query).toEqual({ org: 'hcmus' });
});
