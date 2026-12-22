import { flushPromises } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { sessionUser, signedIn, userPage } from '@/test/fixtures';
import { mockApi, ok } from '@/test/mock-api';
import { mountApp } from '@/test/mount';

vi.setConfig({ testTimeout: 30_000 });

const target = (isBanned: boolean) =>
  userPage({
    id: '0192a000-0000-7000-8000-000000000002',
    username: 'user_02',
    displayName: 'user_02',
    displayRank: isBanned ? 'banned' : 'user',
    staff: { banReason: isBanned ? 'Gian lận' : null, isActive: !isBanned, isSuperuser: false },
  });

describe('profile header: banning', () => {
  it('replaces the action with the ban and its reason once the user is banned', async () => {
    let isBanned = false;
    mockApi({
      'GET /auth/me': signedIn({
        user: sessionUser({ isStaff: true, permissions: ['judge.ban_user'] }),
      }),
      'GET /profile': ok({ organizations: [], bitRoam: { count: 1, on: false } }),
      'GET /users/user_02': () => ok(target(isBanned)),
      'GET /users/user_02/ratings': ok([]),
      'GET /users/user_02/activity': ok({
        since: '2025-03-15T12:00:00Z',
        timezone: 'UTC',
        days: {},
      }),
      'POST /users/user_02/ban': () => {
        isBanned = true;
        return ok(null);
      },
    });
    const { wrapper } = await mountApp('/users/user_02');
    await flushPromises();
    await wrapper.get('[data-testid="ban-open"]').trigger('click');
    await flushPromises();
    const dialog = document.querySelector('[role="alertdialog"], [role="dialog"]')!;
    const reason = dialog.querySelector('textarea')!;
    reason.value = 'Gian lận';
    reason.dispatchEvent(new Event('input'));
    await flushPromises();
    [...dialog.querySelectorAll('button')]
      .find((button) => button.textContent!.includes('Cấm user_02'))!
      .click();
    await flushPromises();
    await flushPromises();
    expect(wrapper.find('[data-testid="ban-open"]').exists()).toBe(false);
    expect(wrapper.get('[data-testid="ban-status"]').text()).toContain('Gian lận');
    expect(wrapper.find('[data-testid="unban-open"]').exists()).toBe(true);
  });
});
