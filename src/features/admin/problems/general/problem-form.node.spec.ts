import { expect, it } from 'vitest';
import { editableProblem, problemEditingMeta } from '@/test/admin-fixtures/problems';
import { cloneValue } from '../../ui/form/dirty-form';
import { checkProblemChanges, toProblemForm } from './problem-form';
import type { ProblemForm } from './problem-form';

const nobody = () => false;
/** A stored problem whose limits are outside today's rules, as older problems have. */
const legacy = () =>
  toProblemForm(
    editableProblem({
      timeLimit: 30,
      points: 0,
      languageLimits: [{ language: 'PY3', timeLimit: 40, memoryLimit: 262144 }],
    }),
    problemEditingMeta(),
  );
const errorsAfter = (change: (form: ProblemForm) => void) => {
  const seed = legacy();
  const form = cloneValue(seed);
  change(form);
  return Object.keys(checkProblemChanges(seed, form, nobody));
};

it('lets another field be saved while an untouched one breaks a rule', () => {
  expect(errorsAfter((form) => (form.name = 'New name'))).toEqual([]);
});

it('checks a field that was changed', () => {
  expect(errorsAfter((form) => (form.points = 100))).toEqual(['points']);
  expect(errorsAfter((form) => (form.timeLimit = 20))).toEqual(['timeLimit']);
  expect(errorsAfter((form) => (form.languageLimits[0]!.memoryLimit = 1024))).toEqual([
    'languageLimits.0.timeLimit',
  ]);
});
