import { describe, expect, it } from 'vitest';
import type { DailyAttendanceSchedule } from '../../_apis/attendances';
import { getWorkersByPeriod } from './getWorkersByPeriod';

const createSchedule = (
  workScheduleId: number,
  memberId: number,
  startTime: string,
  endTime: string,
): DailyAttendanceSchedule => ({
  workScheduleId,
  memberId,
  startTime,
  endTime,
  workStatus: 'SCHEDULED',
  attendanceStatus: null,
  checkInAt: null,
});

const members = [
  { memberId: 1, name: '홍길동' },
  { memberId: 2, name: '김민지' },
  { memberId: 3, name: '이서준' },
];

const schedules = [
  createSchedule(101, 1, '09:00', '10:00'),
  createSchedule(102, 2, '09:30', '10:00'),
  createSchedule(103, 3, '13:00', '13:30'),
];

describe('getWorkersByPeriod', () => {
  it('칸의 근무 일정으로 오전·오후 근무자를 members 순서대로 모으고, 그 시간대에 근무하지 않는 사람은 뺀다', () => {
    const workers = getWorkersByPeriod({
      members,
      schedules,
      morning: [
        { time: '09:00', count: 1, workScheduleIds: [101] },
        { time: '09:30', count: 2, workScheduleIds: [101, 102] },
      ],
      afternoon: [{ time: '13:00', count: 1, workScheduleIds: [103] }],
    });

    expect(workers.MORNING.map(({ userId, userName }) => ({ userId, userName }))).toEqual([
      { userId: 1, userName: '홍길동' },
      { userId: 2, userName: '김민지' },
    ]);
    expect(workers.AFTERNOON.map(({ userId }) => userId)).toEqual([3]);
  });

  it('사람마다 근무하는 30분 칸을 시각 순으로 담는다', () => {
    const workers = getWorkersByPeriod({
      members,
      schedules,
      morning: [
        { time: '09:00', count: 1, workScheduleIds: [101] },
        { time: '09:30', count: 2, workScheduleIds: [101, 102] },
      ],
      afternoon: [],
    });

    expect(workers.MORNING[0]?.workSlots).toEqual([
      { start: '09:00', end: '09:30' },
      { start: '09:30', end: '10:00' },
    ]);
  });

  it('근무자가 없으면 빈 배열이다', () => {
    expect(getWorkersByPeriod({ members: [], schedules: [], morning: [], afternoon: [] })).toEqual({
      MORNING: [],
      AFTERNOON: [],
    });
  });
});
