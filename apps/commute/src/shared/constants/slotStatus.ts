// 시간표 칸 하나의 상태. 서버 칸 상태(work-schedules API)와 이름을 맞춘다
// - EMPTY: 빈 칸 (신청 가능)
// - UNAVAILABLE: 신청 불가
// - PENDING_ADD: 추가 예정
// - PENDING_DELETE: 삭제 예정
// - MY_SCHEDULE: 내 근무 (신청 완료)
// - OVER_CAPACITY: 정원 초과. 관리자 수정요청 시간표에서 추가하려는 칸 중 승인하면 동시 근무 최대 인원을 넘는 칸
export const SLOT_STATUS = {
  EMPTY: 'EMPTY',
  UNAVAILABLE: 'UNAVAILABLE',
  PENDING_ADD: 'PENDING_ADD',
  PENDING_DELETE: 'PENDING_DELETE',
  MY_SCHEDULE: 'MY_SCHEDULE',
  OVER_CAPACITY: 'OVER_CAPACITY',
} as const;

export type SlotStatus = (typeof SLOT_STATUS)[keyof typeof SLOT_STATUS];
