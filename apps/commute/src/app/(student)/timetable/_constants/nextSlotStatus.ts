import { SLOT_STATUS, type SlotStatus } from '@/shared/constants/slotStatus';

// edit 모드에서 슬롯을 눌렀을 때 바뀌는 상태. 없는 상태(신청 불가)는 누를 수 없다.
export const EDIT_NEXT_STATUS: Partial<Record<SlotStatus, SlotStatus>> = {
  [SLOT_STATUS.AVAILABLE]: SLOT_STATUS.PENDING_ADD,
  [SLOT_STATUS.PENDING_ADD]: SLOT_STATUS.AVAILABLE,
  [SLOT_STATUS.APPLIED]: SLOT_STATUS.PENDING_DELETE,
  [SLOT_STATUS.PENDING_DELETE]: SLOT_STATUS.APPLIED,
};

// apply 모드에서 슬롯을 눌렀을 때 바뀌는 상태. 신청은 예정 단계 없이 바로 신청·취소된다.
export const APPLY_NEXT_STATUS: Partial<Record<SlotStatus, SlotStatus>> = {
  [SLOT_STATUS.AVAILABLE]: SLOT_STATUS.APPLIED,
  [SLOT_STATUS.APPLIED]: SLOT_STATUS.AVAILABLE,
};
