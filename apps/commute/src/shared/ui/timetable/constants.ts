import { SLOT_STATUS, type SlotStatus } from '@/shared/constants/slotStatus';

import type { SlotStatusLegendItem } from './types';

// 표 전체의 상태
// - READ: 보기 전용. 슬롯을 클릭할 수 없다.
// - EDIT: 슬롯을 눌러 추가(c)·삭제(d)를 표시하고, 다시 눌러 되돌린다(u). 관리자 승인이 필요해 '예정' 상태를 거친다.
// - APPLY: 근로 신청. EDIT처럼 추가·취소를 표시하고, 신청하기를 누르면 한 번에 저장된다.
export const TIME_TABLE_MODE = {
  READ: 'read',
  EDIT: 'edit',
  APPLY: 'apply',
} as const;

// 칸 상태별 모양. 표 칸과 범례가 같이 쓴다
export const SLOT_STATUS_CLASS_NAME: Record<SlotStatus, string> = {
  [SLOT_STATUS.AVAILABLE]: 'border border-gray-400/30 bg-black-1',
  [SLOT_STATUS.UNAVAILABLE]: 'border border-gray-400/30 bg-gray-50',
  [SLOT_STATUS.PENDING_ADD]: 'border-2 border-blue bg-black-1',
  [SLOT_STATUS.PENDING_DELETE]: 'border-2 border-red bg-black-1',
  [SLOT_STATUS.APPLIED]: 'border border-blue bg-blue',
  [SLOT_STATUS.OVER_CAPACITY]: 'border-2 border-red bg-red/10',
};

// 수정 요청 시간표 범례. 관리자 승인 전이라 추가·삭제가 '예정'으로 보인다 (근로학생 수정 요청·관리자 수정요청 화면 공통)
export const CHANGE_REQUEST_LEGEND_ITEMS: SlotStatusLegendItem[] = [
  { status: SLOT_STATUS.APPLIED, label: '신청 완료' },
  { status: SLOT_STATUS.PENDING_ADD, label: '추가 예정' },
  { status: SLOT_STATUS.PENDING_DELETE, label: '삭제 예정' },
  { status: SLOT_STATUS.UNAVAILABLE, label: '신청 불가' },
];

// 근로 신청 시간표 범례. 수정 요청과 같은 칸 모양이고, 삭제 대신 '취소'라고 부른다
export const APPLY_LEGEND_ITEMS: SlotStatusLegendItem[] = [
  { status: SLOT_STATUS.APPLIED, label: '신청 완료' },
  { status: SLOT_STATUS.PENDING_ADD, label: '추가' },
  { status: SLOT_STATUS.PENDING_DELETE, label: '취소' },
  { status: SLOT_STATUS.UNAVAILABLE, label: '신청 불가' },
];
