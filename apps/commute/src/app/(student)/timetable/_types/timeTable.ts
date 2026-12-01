import type { SlotStatus } from '@/shared/constants/slotStatus';

// 근로학생 시간표 화면만 쓰는 타입. 표 모양(칸 상태·칸 데이터·요일)은 공통 컴포넌트 shared/ui/timetable에 있다

// edit·apply 모드에서 바뀐 칸 하나. 수정 요청·신청을 보낼 때 이 목록을 쓴다.
export type SlotEdit = {
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  status: SlotStatus;
};
