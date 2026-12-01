// 시간표 칸 하나의 상태
// - AVAILABLE: 신청 가능
// - UNAVAILABLE: 신청 불가
// - PENDING_ADD: 추가 예정
// - PENDING_DELETE: 삭제 예정
// - APPLIED: 신청 완료
// - OVER_CAPACITY: 정원 초과. 관리자 수정요청 시간표에서 추가하려는 칸 중 승인하면 동시 근무 최대 인원을 넘는 칸
export const SLOT_STATUS = {
  AVAILABLE: 'AVAILABLE',
  UNAVAILABLE: 'UNAVAILABLE',
  PENDING_ADD: 'PENDING_ADD',
  PENDING_DELETE: 'PENDING_DELETE',
  APPLIED: 'APPLIED',
  OVER_CAPACITY: 'OVER_CAPACITY',
} as const;

export type SlotStatus = (typeof SLOT_STATUS)[keyof typeof SLOT_STATUS];
