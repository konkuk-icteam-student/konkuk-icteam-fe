import type { WorkShift } from '@/shared/apis/student/workShifts';

export type WorkShiftView = WorkShift & {
  canClockIn: boolean;
};
