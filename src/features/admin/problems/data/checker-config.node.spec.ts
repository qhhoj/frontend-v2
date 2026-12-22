import { expect, it } from 'vitest';
import { problemData } from '@/test/admin-fixtures/problems';
import { setArg, setFamily } from './checker-config';
import { countDataChanges, toDataBody, toDataForm } from './test-cases';

it('keeps the argument keys it does not show and leaves the loaded data alone', () => {
  const stored = { type: 'themis', files: 'checker.cpp', treat_checker_points_as_percentage: true };
  const data = problemData({ checker: 'bridged', checkerArgs: { ...stored } });
  const form = toDataForm(data);
  setFamily(form, 'default');
  expect(toDataBody(form).checkerArgs).toEqual({ type: 'default', files: 'checker.cpp' });
  expect(data.checkerArgs).toEqual(stored);
});

it('counts no change once an argument is put back, and sends null for none', () => {
  const data = problemData({ checker: 'floats', checkerArgs: null });
  const form = toDataForm(data);
  setArg(form, 'checkerArgs', 'precision', 4);
  expect(countDataChanges(form, toDataForm(data))).toBe(1);
  setArg(form, 'checkerArgs', 'precision', undefined);
  expect(countDataChanges(form, toDataForm(data))).toBe(0);
  expect(toDataBody(form).checkerArgs).toBeNull();
});
