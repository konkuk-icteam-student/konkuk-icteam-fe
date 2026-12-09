import { describe, expect, it } from 'vitest';
import { getMonthLastWeekStartKey } from './viewableWeeks';

describe('getMonthLastWeekStartKey', () => {
  it('말일이 평일이면 말일이 든 주다', () => {
    expect(getMonthLastWeekStartKey('2026-11')).toBe('2026-11-30');
    expect(getMonthLastWeekStartKey('2026-12')).toBe('2026-12-28');
  });

  it('말일이 주말이면 마지막 평일이 든 주다', () => {
    // 2026.10.31은 토요일 → 마지막 평일 10.30(금)이 든 주
    expect(getMonthLastWeekStartKey('2026-10')).toBe('2026-10-26');
  });
});
