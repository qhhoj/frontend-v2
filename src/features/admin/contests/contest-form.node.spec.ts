import { describe, expect, it } from 'vitest';
import { editableContest } from '@/test/admin-fixtures/contests';
import {
  changedContestFields,
  emptyContestForm,
  toContestBody,
  toContestForm,
  type ContestForm,
} from './contest-form';

const user = (id: string) => ({ id, username: id });
const formWith = (edits: Partial<ContestForm>): ContestForm => ({
  ...emptyContestForm(),
  ...edits,
});

describe('the body that saves a contest', () => {
  const stored = editableContest(
    { formatName: 'icpc', formatConfig: { penalty: 40 }, timeLimit: 3600 },
    { curators: ['u1'], lockedAfter: '2026-10-09T00:00:00Z', ratingFloor: 1200 },
  );
  const patchOf = (edits: Partial<ContestForm>) => {
    const before = toContestForm(stored);
    return changedContestFields(before, { ...toContestForm(stored), ...edits });
  };

  it('is empty when nothing changed', () => {
    expect(patchOf({})).toEqual({});
  });

  it('carries only the changed fields, people as ids', () => {
    expect(
      patchOf({
        name: 'Vòng 2',
        curators: [user('u1'), user('u2')],
        balloonStaff: [user('u3')],
        showSubmissionList: true,
        ratingCeiling: 2400,
        rules: 'Không trao đổi.',
      }),
    ).toEqual({
      name: 'Vòng 2',
      curators: ['u1', 'u2'],
      balloonStaff: ['u3'],
      showSubmissionList: true,
      ratingCeiling: 2400,
      rules: 'Không trao đổi.',
    });
  });

  it('clears an optional time or number with null', () => {
    expect(patchOf({ timeLimit: null, lockedAfter: '', ratingFloor: null })).toEqual({
      timeLimit: null,
      lockedAfter: null,
      ratingFloor: null,
    });
  });

  it('leaves out a required field that was emptied', () => {
    expect(patchOf({ startTime: '', pointsPrecision: Number.NaN })).toEqual({});
  });

  it('sends the format settings with a new format', () => {
    const vnoj = { penalty: 5, lso: false };
    expect(patchOf({ formatName: 'vnoj', formatConfig: vnoj })).toEqual({
      formatName: 'vnoj',
      formatConfig: vnoj,
    });
  });

  it('sends an access code when typed, and an empty one to remove it', () => {
    expect(patchOf({ accessCode: 'abc', removeRankingAccessCode: true })).toEqual({
      accessCode: 'abc',
      rankingAccessCode: '',
    });
  });
});

describe('the body that creates a contest', () => {
  it('carries what the create page asks and the labels and precision it chooses', () => {
    const form = formWith({
      key: 'r43',
      name: ' Vòng 43 ',
      startTime: '2026-10-08T08:00:00.000Z',
      endTime: '2026-10-08T11:00:00.000Z',
    });
    expect(toContestBody(form)).toEqual({
      key: 'r43',
      name: 'Vòng 43',
      startTime: '2026-10-08T08:00:00.000Z',
      endTime: '2026-10-08T11:00:00.000Z',
      labelStyle: 'alpha',
      pointsPrecision: 2,
    });
  });
});
