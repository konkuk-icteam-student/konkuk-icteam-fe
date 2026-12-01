import { SLOT_STATUS, type SlotStatus } from '@/shared/constants/slotStatus';

// 칸을 눌렀을 때 바뀌는 상태 (수정 요청·신청 공통). 없는 상태(신청 불가)는 누를 수 없다.
// 빈 칸은 추가, 내 칸은 삭제(신청에서는 취소)로 표시하고, 다시 누르면 되돌린다
export const NEXT_SLOT_STATUS: Partial<Record<SlotStatus, SlotStatus>> = {
  [SLOT_STATUS.AVAILABLE]: SLOT_STATUS.PENDING_ADD,
  [SLOT_STATUS.PENDING_ADD]: SLOT_STATUS.AVAILABLE,
  [SLOT_STATUS.APPLIED]: SLOT_STATUS.PENDING_DELETE,
  [SLOT_STATUS.PENDING_DELETE]: SLOT_STATUS.APPLIED,
};
