import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { editableContest } from '@/test/admin-fixtures/contests';
import { sessionUser, signedIn } from '@/test/fixtures';
import { mockApi } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import ContestVisibilitySwitch from './ContestVisibilitySwitch.vue';

async function lockOf(isVisible: boolean) {
  mockApi({ 'GET /auth/me': signedIn({ user: sessionUser({ permissions: [] }) }) });
  const wrapper = mountComponent(ContestVisibilitySwitch, {
    props: { contest: editableContest({}, { isVisible }) },
  });
  await flushPromises();
  return wrapper.get('[role="switch"]').attributes('aria-disabled');
}

describe('ContestVisibilitySwitch without the visibility permission', () => {
  it('hides a contest that is shown', async () => {
    expect(await lockOf(true)).toBeUndefined();
  });

  it('cannot show one that is hidden', async () => {
    expect(await lockOf(false)).toBe('true');
  });
});
