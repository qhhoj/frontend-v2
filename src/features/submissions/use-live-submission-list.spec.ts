import { computed, defineComponent, ref } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SubmissionListItem } from '@/api/types/submissions';
import { FakeEventSource } from '@/test/fake-event-source';
import { signedOut, submissionItem } from '@/test/fixtures';
import { mockApi, page } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import { useLiveSubmissionList } from './use-live-submission-list';
import { useScopedSubmissionListQuery } from './submissions.queries';
import { parseSubmissionFilters } from './use-submission-filters';
import type { SubmissionScope } from './list/submission-scope';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

function mountList(startPage = 1) {
  const answer = { rows: [submissionItem({ id: 'sub-1' })], total: 100 };
  const calls = mockApi({
    'GET /auth/me': signedOut,
    'GET /submissions': () =>
      page(answer.rows, { page: startPage, pageSize: 50, total: answer.total }),
  });
  const filters = ref({ ...parseSubmissionFilters({}), page: startPage });
  let live!: ReturnType<typeof useLiveSubmissionList>;
  let rows!: { value: SubmissionListItem[] };
  mountComponent(
    defineComponent({
      setup() {
        const scope = ref<SubmissionScope>({ kind: 'global' });
        const query = useScopedSubmissionListQuery(scope, filters);
        const shown = computed(() => query.data.value?.items ?? []);
        rows = shown;
        live = useLiveSubmissionList({
          scope,
          filters,
          rows: shown,
          total: computed(() =>
            query.isPlaceholderData.value ? undefined : query.data.value?.meta.total,
          ),
          enabled: ref(true),
          refetchRows: async () => (await query.refetch()).data?.items,
          goToFirstPage: () => {},
        });
        return () => null;
      },
    }),
  );
  const listReads = () => calls.filter((call) => call.path.endsWith('/submissions')).length;
  return { answer, filters, live, rows: () => rows.value.map((row) => row.id), listReads };
}
const stream = () => FakeEventSource.instances.at(-1)!;

describe('the live submission list after missed updates', () => {
  const grown = [submissionItem({ id: 'sub-2' }), submissionItem({ id: 'sub-1' })];

  it('shows a row that arrived while the connection was down', async () => {
    const { answer, rows } = mountList();
    await vi.advanceTimersByTimeAsync(10);
    answer.rows = grown;
    stream().fail(true);
    await vi.advanceTimersByTimeAsync(1500);
    stream().emit('open', {});
    await vi.advanceTimersByTimeAsync(100);
    expect(rows()).toEqual(['sub-2', 'sub-1']);
  });

  it('reads the list again when the server says updates were dropped', async () => {
    const { answer, rows } = mountList();
    await vi.advanceTimersByTimeAsync(10);
    answer.rows = grown;
    stream().emit('resync', {});
    await vi.advanceTimersByTimeAsync(100);
    expect(rows()).toEqual(['sub-2', 'sub-1']);
  });

  it('reads the list once when the viewer reconnects', async () => {
    const { live, listReads } = mountList();
    await vi.advanceTimersByTimeAsync(10);
    const before = listReads();
    live.reconnect();
    await vi.advanceTimersByTimeAsync(100);
    expect(listReads()).toBe(before + 1);
  });
});

it('starts counting new rows afresh when the judging-state filter changes', async () => {
  const { answer, filters, live } = mountList(2);
  await vi.advanceTimersByTimeAsync(10);
  answer.total = 103;
  stream().emit('queued', { type: 'queued', submissionId: 'sub-9' });
  await vi.advanceTimersByTimeAsync(4000);
  expect(live.newCount.value).toBe(3);
  filters.value = { ...filters.value, statusGroups: ['grading'] };
  await flushPromises();
  expect(live.newCount.value).toBe(0);
});
