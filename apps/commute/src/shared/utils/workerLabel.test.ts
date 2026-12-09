import { describe, expect, it } from 'vitest';
import {
  createWorkerOptionLabel,
  findWorkerByOptionLabel,
  formatWorkerDetail,
  type SearchableWorker,
} from './workerLabel';

const WORKER: SearchableWorker = {
  memberId: 1,
  name: '홍길동',
  department: '컴퓨터공학부',
  studentId: '202312345',
};

describe('workerLabel', () => {
  it('학과·학번을 이어 붙이고, 없는 값은 뺀다', () => {
    expect(formatWorkerDetail(WORKER)).toBe('컴퓨터공학부 · 202312345');
    expect(formatWorkerDetail({ ...WORKER, department: null })).toBe('202312345');
    expect(formatWorkerDetail({ ...WORKER, department: null, studentId: null })).toBe('');
  });

  it('동명이인을 가르도록 이름 뒤에 학과·학번을 붙이고, 없으면 이름만 쓴다', () => {
    expect(createWorkerOptionLabel(WORKER)).toBe('홍길동 (컴퓨터공학부 · 202312345)');
    expect(createWorkerOptionLabel({ ...WORKER, department: null, studentId: null })).toBe(
      '홍길동',
    );
  });

  it('목록 글자와 정확히 같을 때만 근로학생을 찾는다', () => {
    expect(findWorkerByOptionLabel([WORKER], '홍길동 (컴퓨터공학부 · 202312345)')?.memberId).toBe(
      1,
    );
    expect(findWorkerByOptionLabel([WORKER], '홍길동')).toBeUndefined();
  });
});
