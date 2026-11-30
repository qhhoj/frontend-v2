import { describe, expect, it } from 'vitest';
import { tagToneOf } from './tag-tone';

describe('tag tone', () => {
  it('gives a name one tone from tag-1 to tag-8, always the same', () => {
    const tone = tagToneOf('Quy hoạch động');
    expect(tone).toMatch(/^tag-[1-8]$/);
    expect(tagToneOf('Quy hoạch động')).toBe(tone);
  });

  it('ignores case, outer and repeated spaces and the composition of accents', () => {
    const tone = tagToneOf('Quy hoạch động');
    expect(tagToneOf('  quy   HOẠCH động ')).toBe(tone);
    expect(tagToneOf('Quy hoạch động'.normalize('NFD'))).toBe(tone);
  });

  it('uses more than one tone across common names', () => {
    const names = [
      'Đồ thị',
      'Quy hoạch động',
      'Tham lam',
      'Toán học',
      'Xâu',
      'Cấu trúc dữ liệu',
      'Hình học',
      'Chia để trị',
    ];
    expect(new Set(names.map(tagToneOf)).size).toBeGreaterThan(3);
  });
});
