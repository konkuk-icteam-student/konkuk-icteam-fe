import type { SlotStatus, SlotStatusLegendItem } from './types';

// 표 전체의 상태
// - READ: 보기 전용. 슬롯을 클릭할 수 없다.
// - EDIT: 슬롯을 눌러 추가(c)·삭제(d)를 표시하고, 다시 눌러 되돌린다(u). 관리자 승인이 필요해 '예정' 상태를 거친다.
// - APPLY: 근로 신청. 예정 상태 없이 누르면 바로 신청, 다시 누르면 취소된다.
export const TIME_TABLE_MODE = {
  READ: 'read',
  EDIT: 'edit',
  APPLY: 'apply',
} as const;

// 슬롯 하나의 상태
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
