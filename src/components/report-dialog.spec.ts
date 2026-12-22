import { flushPromises } from '@vue/test-utils';
import { expect, it } from 'vitest';
import type { Component } from 'vue';
import CommentReportDialog from '@/features/comments/CommentReportDialog.vue';
import ReportShareDialog from '@/features/shares/ReportShareDialog.vue';
import { signedIn } from '@/test/fixtures';
import { mockApi } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';

it.each<[string, Component, Record<string, string>, string, string]>([
  [
    'comment',
    CommentReportDialog,
    { commentId: '7', author: 'an' },
    'POST /comments/7/reports',
    'Bạn đã báo cáo bình luận này rồi.',
  ],
  [
    'share',
    ReportShareDialog,
    { code: 'abc' },
    'POST /shares/abc/reports',
    'Bạn đã báo cáo liên kết này rồi.',
  ],
])('sends a %s report, keeps it when refused', async (_name, dialog, props, route, refusal) => {
  mockApi({
    'GET /auth/me': signedIn(),
    [route]: { status: 409, body: { error: { code: 'conflict', message: '' } } },
  });
  const wrapper = mountComponent(dialog, { props: { ...props, visible: false } });
  await wrapper.setProps({ visible: true } as object);
  await flushPromises();
  const form = document.querySelector('form')!;
  form.querySelector<HTMLElement>('[role="radio"]')!.click();
  const note = form.querySelector('textarea')!;
  note.value = 'Look here';
  note.dispatchEvent(new Event('input'));
  await flushPromises();
  form.dispatchEvent(new Event('submit', { cancelable: true }));
  await flushPromises();
  expect(document.body.textContent).toContain(refusal);
  expect(note.value).toBe('Look here');
  wrapper.unmount();
});
