import { computed, defineComponent, ref } from 'vue';
import { useQuery } from '@tanstack/vue-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SubmissionDetail } from '@/api/types/submissions';
import { useSubmitResult } from '@/features/problems/use-submit-result';
import { FakeEventSource } from '@/test/fake-event-source';
import { signedOut, submissionDetail } from '@/test/fixtures';
import { fail, mockApi, ok } from '@/test/mock-api';
import type { MockResponse } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const queued = submissionDetail({ status: 'QU', result: null, points: null, cases: [] });
const accepted = submissionDetail({
  status: 'D',
  result: 'AC',
  points: 100,
  casePoints: 20,
  cases: [],
});

/** The problem page's result strip for `sub-1`, beside a page that shows the viewer's contest. */
function mountStrip(first: SubmissionDetail) {
  const answer: { row: MockResponse } = { row: ok(first) };
  const calls = mockApi({ 'GET /auth/me': signedOut, 'GET /submissions/sub-1': () => answer.row });
  const contestReads = vi.fn(() => Promise.resolve(null));
  let result!: ReturnType<typeof useSubmitResult>;
  const wrapper = mountComponent(
    defineComponent({
      setup() {
        useQuery({ queryKey: ['contests', 'detail', 'me', 'r42'], queryFn: contestReads });
        const scale = computed(() => ({ problemPoints: 100, contest: null }));
        result = useSubmitResult(ref('sub-1'), scale);
        return () => null;
      },
    }),
  );
  return { answer, calls, contestReads, result, wrapper };
}
/** The server refuses every connection until the client stops trying. */
async function refuseStream() {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    FakeEventSource.instances.at(-1)?.fail();
    await vi.advanceTimersByTimeAsync(40_000);
  }
}

describe('a submission whose live stream is refused', () => {
  it('still gets its verdict', async () => {
    const { answer, result } = mountStrip(queued);
    await vi.advanceTimersByTimeAsync(10);
    await refuseStream();
    expect(result.isFinished.value).toBe(false);
    answer.row = fail(503, 'unavailable'); // one failed read does not end the wait
    await vi.advanceTimersByTimeAsync(10_000);
    answer.row = ok(accepted);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(result.isFinished.value).toBe(true);
    expect(result.verdict.value.code).toBe('AC');
  });
  it('is not read again once it is graded, nor after the page is left', async () => {
    const graded = mountStrip(queued);
    await vi.advanceTimersByTimeAsync(10);
    await refuseStream();
    graded.answer.row = ok(accepted);
    await vi.advanceTimersByTimeAsync(20_000);
    const readsOnceGraded = graded.calls.length;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(graded.calls).toHaveLength(readsOnceGraded);

    const left = mountStrip(queued);
    await vi.advanceTimersByTimeAsync(10);
    await refuseStream();
    left.wrapper.unmount();
    const readsOnceLeft = left.calls.length;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(left.calls).toHaveLength(readsOnceLeft);
  });
  it('waits while the tab is hidden', async () => {
    const { calls } = mountStrip(queued);
    await vi.advanceTimersByTimeAsync(10);
    await refuseStream();
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    const readsBefore = calls.length;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(calls).toHaveLength(readsBefore);
    hidden.mockRestore();
  });
});

describe('a graded contest submission', () => {
  const contest = { key: 'r42', points: 100 } as SubmissionDetail['contest'];
  it("refreshes the viewer's contest, again once the server has counted the result", async () => {
    const { answer, contestReads } = mountStrip({ ...queued, contest });
    await vi.advanceTimersByTimeAsync(10);
    expect(contestReads).toHaveBeenCalledTimes(1);
    answer.row = ok({ ...accepted, contest });
    FakeEventSource.instances.at(-1)!.emit('done', { submissionId: 'sub-1', status: 'D' });
    await vi.advanceTimersByTimeAsync(100);
    expect(contestReads).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(5000);
    expect(contestReads).toHaveBeenCalledTimes(3);
  });
  it('leaves contests alone for a practice submission', async () => {
    const { answer, contestReads } = mountStrip(queued);
    await vi.advanceTimersByTimeAsync(10);
    answer.row = ok(accepted);
    FakeEventSource.instances.at(-1)!.emit('done', { submissionId: 'sub-1', status: 'D' });
    await vi.advanceTimersByTimeAsync(5000);
    expect(contestReads).toHaveBeenCalledTimes(1);
  });
});
