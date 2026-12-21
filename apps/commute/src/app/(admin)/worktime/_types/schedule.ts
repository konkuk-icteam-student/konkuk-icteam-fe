import type { WorkScheduleUser } from '@/shared/apis/admin/workSchedules';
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

// 편집하며 모아 둔 수정 한 건. 보내기 전까지는 서버에 반영하지 않는다.
// 추가는 서버 배치 id가 없어서 음수 임시 id를 쓴다
export type ScheduleEdit = {
  type: 'ADD' | 'REMOVE';
  scheduleId: number;
  dateKey: string;
  start: string;
  end: string;
  userId: number;
  userName: string;
};
