import type { WorkScheduleUser } from '../../_apis/workSchedules';
import type { WeekDay } from '../../_utils/weekKey';

// 칸에 넣을 사람. 배치 id는 넣은 뒤에 서버가 정한다
export type ScheduleCellWorker = Pick<WorkScheduleUser, 'userId' | 'userName'>;

export type ScheduleCell = {
  dateKey: string;
  start: string;
  end: string;
  users: WorkScheduleUser[];
  isUnavailable: boolean;
};

export type ScheduleDay = WeekDay & {
  cells: ScheduleCell[];
  isBlocked: boolean;
  isEditable: boolean;
};
