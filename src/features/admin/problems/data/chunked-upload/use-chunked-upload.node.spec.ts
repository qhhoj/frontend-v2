import { effectScope } from 'vue';
import { afterEach, expect, it } from 'vitest';
import { problemData } from '@/test/admin-fixtures/problems';
import { fail, mockApi, ok } from '@/test/mock-api';
import type { MockHandler } from '@/test/mock-api';
import { useChunkedUpload } from './use-chunked-upload';

const SESSION = { id: 'u1', chunkBytes: 4, chunkCount: 1, received: [] as number[] };
const RENAMED = fail(409, 'conflict', undefined, [
  { field: 'code', code: 'problem_renamed', message: 'renamed' },
]);
const file = () => new File(['data'], 'tests.zip', { lastModified: 1 });

let stop: () => void = () => undefined;
afterEach(() => stop());

/** The data tab of `code`; the tab open before it closes, as on the page. */
function openTab(code: string, problemId = 'p1') {
  stop();
  const scope = effectScope();
  stop = () => scope.stop();
  return scope.run(() =>
    useChunkedUpload(
      () => code,
      () => problemId,
    ),
  )!;
}

/** The upload whose completion answers that the problem was renamed; then the routes of the new code. */
async function renameDuringUpload(newCodeRoutes: Record<string, MockHandler>) {
  const calls = mockApi({
    'POST /problems/old/data/uploads': ok(SESSION),
    'GET /problems/old/data/uploads/u1': ok(SESSION),
    'PUT /problems/old/data/uploads/u1/chunks/0': ok({ ...SESSION, received: [0] }),
    'POST /problems/old/data/uploads/u1/complete': RENAMED,
    ...newCodeRoutes,
  });
  const tab = openTab('old');
  await expect(tab.upload(file())).rejects.toMatchObject({ status: 409 });
  expect(tab.interrupted.value).toBeNull();
  return calls;
}
const sentTo = (calls: { method: string; path: string }[], code: string) =>
  calls
    .filter((call) => call.path.startsWith(`/problems/${code}/`))
    .map((call) => `${call.method} ${call.path.replace(`/problems/${code}/data/uploads`, '')}`);

it('finishes the kept session under the new code without sending the file again', async () => {
  const calls = await renameDuringUpload({
    'GET /problems/new/data/uploads/u1': ok({ ...SESSION, received: [0] }),
    'POST /problems/new/data/uploads/u1/complete': ok(problemData()),
  });
  await expect(openTab('new').upload(file())).resolves.toMatchObject({ archive: 'hcmus41c.zip' });
  const requests = sentTo(calls, 'new');
  expect(requests.at(-1)).toBe('POST /u1/complete');
  expect(requests.some((request) => request.startsWith('PUT'))).toBe(false);
  expect(calls.some((call) => call.method === 'DELETE')).toBe(false);
});

it('starts afresh under the new code when the server dropped the session', async () => {
  const fresh = { ...SESSION, id: 'u2' };
  const calls = await renameDuringUpload({
    'GET /problems/new/data/uploads/u1': fail(404, 'not_found'),
    'POST /problems/new/data/uploads': ok(fresh),
    'GET /problems/new/data/uploads/u2': ok(fresh),
    'PUT /problems/new/data/uploads/u2/chunks/0': ok({ ...fresh, received: [0] }),
    'POST /problems/new/data/uploads/u2/complete': ok(problemData()),
  });
  await openTab('new').upload(file());
  expect(sentTo(calls, 'new')).toContain('POST /u2/complete');
});

it('does not carry the session over to another problem', async () => {
  const calls = await renameDuringUpload({
    'POST /problems/other/data/uploads': fail(403, 'forbidden'),
  });
  await expect(openTab('other', 'p2').upload(file())).rejects.toMatchObject({ status: 403 });
  expect(sentTo(calls, 'other')).toEqual(['POST ']);
});
