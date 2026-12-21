import { useReducer } from 'react';
import { ATTENDANCE_STATUS_DOT } from '../_constants/attendance';
import {
  getAttendanceSummary,
  getDailyAttendances,
  updateAttendanceStatus,
  type AttendanceStatus,
} from '@/shared/apis/admin/attendances';

// 고른 날짜의 근무·근태와 요약, 출근 상태를 바꾸는 동작
export default function useDailyAttendances(date: Date, onNotify: (message: string) => void) {
  // TODO: 서버 상태 라이브러리를 쓰면 refresh를 뺀다. 지금은 바꾼 뒤 다시 불러오게 한다
  const [, refresh] = useReducer((count: number) => count + 1, 0);

  const attendances = getDailyAttendances({ date });
  const summary = getAttendanceSummary({ date });
  // 휴일 API가 없어서 근무 일정이 하나도 없는 날을 쉬는 날로 본다
  const isRestDay = attendances.schedules.length === 0;

  const updateStatus = (workScheduleId: number, status: AttendanceStatus) => {
    const { name } = updateAttendanceStatus({ workScheduleId, status });
    refresh();
    onNotify(`${name} 님 출근 상태를 ${ATTENDANCE_STATUS_DOT[status].label}으로 바꿨어요.`);
  };

  return { attendances, summary, isRestDay, updateStatus };
}
