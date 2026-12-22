import { expect, it } from 'vitest';
import { ApiError } from '@/api/client';
import { shareFailureOf } from './share-failure';

it.each([
  ['hidden', 'problem_hidden'],
  ['hidden', 'source_hidden'],
  ['contest_running', 'contest_running'],
])('names the rule of a "%s" refusal by its issue: %s', (code, rule) => {
  const error = new ApiError(code, 403, 'any words', {
    issues: [{ field: '', code: rule, message: '' }],
  });
  expect(shareFailureOf(error)).toEqual({ kind: 'blocked', reason: rule });
});
