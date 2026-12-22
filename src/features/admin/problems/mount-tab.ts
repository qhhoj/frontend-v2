import { defineComponent, h } from 'vue';
import type { Component } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { appPlugins } from '@/app-plugins';
import { createQueryClient } from '@/api/query-client';
import { useSessionStore } from '@/stores/session.store';
import { sessionUser } from '@/test/fixtures';

/** Specs only: one editor tab on a `:code` route, signed in as a superuser, with a second page to leave for. */
export async function mountTab(tab: Component, props: Record<string, unknown> = {}) {
  const pinia = createPinia();
  setActivePinia(pinia);
  useSessionStore().user = sessionUser({ isStaff: true, isSuperuser: true });
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({
    queries: { ...queryClient.getDefaultOptions().queries, retry: false },
  });
  const page = { render: () => h('p', 'elsewhere') };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/problems/:code', name: 'tab', component: tab, props },
      { path: '/away/:code', name: 'away', component: page },
    ],
  });
  await router.push('/problems/hcmus41c');
  const wrapper = mount(RouterView, {
    attachTo: document.body,
    global: { plugins: appPlugins({ pinia, router, queryClient }) },
  });
  await flushPromises();
  return { wrapper, router, queryClient };
}

/** A tab that only runs `setup`, for a composable's spec. */
export async function mountSetup<Result>(setup: () => Result) {
  let result!: Result;
  const mounted = await mountTab(
    defineComponent({
      setup() {
        result = setup();
        return () => null;
      },
    }),
  );
  return { ...mounted, result };
}
