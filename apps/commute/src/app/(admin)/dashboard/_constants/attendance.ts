import type { AttendanceStatus, AttendanceWorkStatus } from '@/shared/apis/admin/attendances';

// 칩 색. 근무 예정 · 근무중 · 근무 완료
export const WORK_STATUS_CHIP: Record<AttendanceWorkStatus, { label: string; className: string }> =
  {
    SCHEDULED: { label: '근무 예정', className: 'bg-gray-50 text-gray-500' },
    WORKING: { label: '근무중', className: 'bg-blue/10 text-blue' },
    DONE: { label: '근무 완료', className: 'bg-green/10 text-green' },
  };

// 칩 점. 정상 출근 · 지각 · 결근 (이 순서로 고르게 보여 준다)
export const ATTENDANCE_STATUS_DOT: Record<
  AttendanceStatus,
  { label: string; dotClassName: string }
> = {
  NORMAL: { label: '정상 출근', dotClassName: 'bg-green' },
  LATE: { label: '지각', dotClassName: 'bg-gold-400' },
  ABSENT: { label: '결근', dotClassName: 'bg-red' },
};
