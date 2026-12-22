import { flushPromises, mount } from '@vue/test-utils';
import { expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { useQueryLeaveGuard } from './use-query-leave-guard';

/** A drawer on `?user=`; closing it also drops the query key, as the user drawer does. */
async function openDrawer() {
  let guard!: ReturnType<typeof useQueryLeaveGuard>;
  const close = vi.fn(() => void router.replace('/'));
  const Drawer = defineComponent({
    setup() {
      guard = useQueryLeaveGuard(
        () => true,
        (to, from) => to.query.user !== from.query.user,
        close,
      );
      return () => h('div');
    },
  });
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: Drawer }],
  });
  await router.push('/?user=an');
  mount(RouterView, { global: { plugins: [router] } });
  await flushPromises();
  return { guard, close, router };
}

it('asks before a dirty drawer closes, then closes it without asking again', async () => {
  const { guard, close, router } = await openDrawer();
  guard.requestClose();
  expect(guard.isLeaveOpen.value).toBe(true);
  expect(close).not.toHaveBeenCalled();

  guard.leaveAnyway();
  await flushPromises();
  expect(close).toHaveBeenCalledOnce();
  expect(guard.isLeaveOpen.value).toBe(false);
  expect(router.currentRoute.value.fullPath).toBe('/');
});

it('asks before a dirty form gives way to another record, then goes there', async () => {
  const { guard, close, router } = await openDrawer();
  await router.push('/?user=binh');
  expect(guard.isLeaveOpen.value).toBe(true);
  expect(router.currentRoute.value.query.user).toBe('an');

  guard.leaveAnyway();
  await flushPromises();
  expect(router.currentRoute.value.query.user).toBe('binh');
  expect(close).not.toHaveBeenCalled();
});
