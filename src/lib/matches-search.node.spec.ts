import { describe, expect, it } from 'vitest';
import { matchesSearch } from './matches-search';

describe('matchesSearch', () => {
  it('ignores case and accents on both sides', () => {
    expect(matchesSearch('do thi', 'Đồ thị')).toBe(true);
    expect(matchesSearch('ĐỒ THỊ', 'do thi co huong')).toBe(true);
    expect(matchesSearch('đồ thị'.normalize('NFD'), 'Đồ thị')).toBe(true);
  });

  it('looks in every text', () => {
    expect(matchesSearch('hcmus', 'Trường Khoa học Tự nhiên', 'HCMUS')).toBe(true);
    expect(matchesSearch('hanoi', 'Trường Khoa học Tự nhiên', 'HCMUS')).toBe(false);
  });

  it('matches everything while nothing is typed', () => {
    expect(matchesSearch('  ', 'Đồ thị')).toBe(true);
  });
});
