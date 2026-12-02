import type { WorkShift } from '@/app/(student)/_apis/workShifts';

export type WorkShiftView = WorkShift & {
  canClockIn: boolean;
};
