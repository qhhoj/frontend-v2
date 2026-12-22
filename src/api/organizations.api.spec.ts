import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockApi, page } from '@/test/mock-api';
import { fetchOpenOrganizations } from './organizations.api';

afterEach(() => vi.unstubAllGlobals());

describe('fetchOpenOrganizations', () => {
  it('asks the server for the open, listed organizations only', async () => {
    const calls = mockApi({ 'GET /organizations': page([]) });
    await fetchOpenOrganizations();
    expect(calls.map(({ query }) => [query.get('open'), query.get('unlisted')])).toEqual([
      ['true', 'false'],
    ]);
  });
});
