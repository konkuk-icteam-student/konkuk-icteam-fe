import { describe, expect, it } from 'vitest';
import { searchMembers } from '../../../_apis/members';
import { findMemberByOptionLabel } from './workerSearch';

describe('workerSearch', () => {
  it('목록 글자와 정확히 같을 때만 근로학생을 찾는다', () => {
    const { members } = searchMembers({ keyword: '홍길동' });

    expect(findMemberByOptionLabel(members, '홍길동 (컴퓨터공학부 · 202312345)')?.memberId).toBe(1);
    expect(findMemberByOptionLabel(members, '홍길동')).toBeUndefined();
  });
});
