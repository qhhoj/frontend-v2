import { expect, it } from 'vitest';
import { applyListEdit } from './list-edit';

it('keeps what was added and removed elsewhere since the form loaded', () => {
  const loaded = ['a', 'b', 'c'];
  const edited = ['a', 'b', 'new'];
  const stored = ['a', 'c', 'joined'];
  expect(applyListEdit(loaded, edited, stored)).toEqual(['a', 'new', 'joined']);
});
