import type { SlotStatus } from '@/shared/constants/slotStatus';

// 근로학생 시간표 화면만 쓰는 타입. 표 모양(칸 상태·칸 데이터·요일)은 공통 컴포넌트 shared/ui/timetable에 있다

// edit·apply 모드에서 바뀐 칸 하나. 수정 요청·신청을 보낼 때 이 목록을 쓴다.
export type SlotEdit = {
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  status: SlotStatus;
};

// 시간표 칸을 그릴 때 쓰는 근무 데이터. 그 달 근로 기준(settings)은 따로 한 번만 불러 넘긴다
export type TimeTableSource = {
  // 처음(서버 기준) 내 근무·신청 칸. key는 createSlotKey로 만든다
  mySlotKeys: Set<string>;
  // 칸마다 근무자 이름 (칸 key → 이름 목록). 칸에 보여 줄 인원은 이 목록의 길이다
  workersBySlot: Record<string, string[]>;
  // 한 칸에 함께 근무할 수 있는 최대 인원
  maxConcurrentWorkers: number;
};
