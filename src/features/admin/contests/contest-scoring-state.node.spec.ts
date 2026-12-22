import { describe, expect, it } from 'vitest';
import { rescoresOn } from './contest-scoring-state';

describe('rescoresOn', () => {
  it('counts a time limit that is added or removed, not one that only changes', () => {
    expect(rescoresOn({ timeLimit: 3600 }, { timeLimit: null })).toBe(true);
    expect(rescoresOn({ timeLimit: null }, { timeLimit: 3600 })).toBe(true);
    expect(rescoresOn({ timeLimit: 7200 }, { timeLimit: 3600 })).toBe(false);
  });

  it('counts the fields scores depend on and no other', () => {
    expect(rescoresOn({ endTime: '2026-10-08T11:00:00.000Z' }, { timeLimit: null })).toBe(true);
    expect(rescoresOn({ name: 'Vòng 2' }, { timeLimit: null })).toBe(false);
  });
});
