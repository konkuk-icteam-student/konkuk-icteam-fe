import { SLOT_STATUS, type SlotStatus } from '@/shared/constants/slotStatus';

import type { SlotStatusLegendItem } from './types';

// 표 전체의 상태
// - READ: 보기 전용. 슬롯을 클릭할 수 없다.
// - EDIT: 슬롯을 눌러 추가·삭제(신청에서는 취소)를 표시하고, 다시 눌러 되돌린다. 수정 요청·근로 신청 공통.
export const TIME_TABLE_MODE = {
  READ: 'read',
  EDIT: 'edit',
} as const;

// 칸 상태별 모양. 표 칸과 범례가 같이 쓴다
export const SLOT_STATUS_CLASS_NAME: Record<SlotStatus, string> = {
  [SLOT_STATUS.EMPTY]: 'border border-gray-400/30 bg-black-1',
  [SLOT_STATUS.UNAVAILABLE]:
    'border border-gray-400/30 bg-gray-50 bg-[repeating-linear-gradient(135deg,color-mix(in_srgb,var(--color-gray-400)_30%,transparent)_0_0.1rem,transparent_0.1rem_0.6rem)]',
  [SLOT_STATUS.PENDING_ADD]: 'border-2 border-blue bg-black-1',
  [SLOT_STATUS.PENDING_DELETE]: 'border-2 border-red bg-black-1',
  [SLOT_STATUS.MY_SCHEDULE]: 'border border-blue bg-blue',
  [SLOT_STATUS.OVER_CAPACITY]: 'border-2 border-red bg-red/10',
};

// 수정 요청 시간표 범례. 관리자 승인 전이라 추가·삭제가 '예정'으로 보인다 (근로학생 수정 요청·관리자 수정요청 화면 공통)
export const CHANGE_REQUEST_LEGEND_ITEMS: SlotStatusLegendItem[] = [
  { status: SLOT_STATUS.MY_SCHEDULE, label: '신청 완료' },
  { status: SLOT_STATUS.PENDING_ADD, label: '추가 예정' },
  { status: SLOT_STATUS.PENDING_DELETE, label: '삭제 예정' },
  { status: SLOT_STATUS.UNAVAILABLE, label: '신청 불가' },
];

// 근로학생 수정 요청 시간표 범례. 이미 보낸 요청이 승인을 기다리는 칸(점선)을 더 보여 준다
export const STUDENT_CHANGE_REQUEST_LEGEND_ITEMS: SlotStatusLegendItem[] = [
  { status: SLOT_STATUS.MY_SCHEDULE, label: '신청 완료' },
  { status: SLOT_STATUS.PENDING_ADD, label: '추가 예정' },
  { status: SLOT_STATUS.PENDING_DELETE, label: '삭제 예정' },
  { status: SLOT_STATUS.EMPTY, label: '승인 대기', isRequested: true },
  { status: SLOT_STATUS.UNAVAILABLE, label: '신청 불가' },
];

// 근로 신청 시간표 범례. 수정 요청과 같은 칸 모양이고, 삭제 대신 '취소'라고 부른다
export const APPLY_LEGEND_ITEMS: SlotStatusLegendItem[] = [
  { status: SLOT_STATUS.MY_SCHEDULE, label: '신청 완료' },
  { status: SLOT_STATUS.PENDING_ADD, label: '추가' },
  { status: SLOT_STATUS.PENDING_DELETE, label: '취소' },
  { status: SLOT_STATUS.UNAVAILABLE, label: '신청 불가' },
];
