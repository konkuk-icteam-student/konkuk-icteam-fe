import { SLOT_STATUS, type SlotStatusLegendItem } from '@/shared/ui';

// 신청 화면 범례: 예정 상태 없이 바로 신청·취소된다
export const APPLY_LEGEND_ITEMS: SlotStatusLegendItem[] = [
  { status: SLOT_STATUS.APPLIED, label: '신청' },
  { status: SLOT_STATUS.AVAILABLE, label: '신청 가능' },
  { status: SLOT_STATUS.UNAVAILABLE, label: '신청 불가' },
];
