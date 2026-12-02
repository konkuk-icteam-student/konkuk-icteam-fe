import type { SlotStatus } from '@/shared/constants/slotStatus';

import type { TIME_TABLE_MODE } from './constants';

// 표 전체의 상태. 값은 TIME_TABLE_MODE를 쓴다
export type TimeTableMode = (typeof TIME_TABLE_MODE)[keyof typeof TIME_TABLE_MODE];

// 표 위에 보여줄 요일 한 칸
export type TimeTableDay = {
  date: string; // YYYY-MM-DD
  label: string;
  dateLabel: string;
};

// 칸에 보여 줄 인원/최대 인원
export type SlotOccupancy = { count: number; maxCount: number };

// 표 상태마다 슬롯이 가져야 하는 값이 다르다. mode로 구분하면 그 상태에 맞는 값만 요구된다.
// occupancy: 칸에 보여 줄 인원. edit·apply는 늘 보여 주고, read는 넘길 때만 보여 준다 (관리자 수정요청 시간표)
export type SlotCellData =
  | { mode: typeof TIME_TABLE_MODE.READ; status: SlotStatus; occupancy?: SlotOccupancy }
  // edit·apply는 칸을 눌러 바꾼다. disabled: 바꿀 수 없는 칸이거나 규칙(주 최대 시간 등)으로 막힌 칸.
  // 막힌 칸도 onClick은 불린다 (막힌 이유를 알려 줄 수 있게)
  | {
      mode: typeof TIME_TABLE_MODE.EDIT;
      status: SlotStatus;
      onClick: () => void;
      disabled: boolean;
      occupancy: SlotOccupancy;
    };

// 표가 그릴 셀 하나. 렌더링용 key만 덧붙인다.
// isRequested: 이미 보낸 수정 요청이 승인을 기다리는 칸. 테두리를 점선으로 그려 지금 바꾼 칸과 구분한다
export type TimeTableCell = SlotCellData & { key: string; isRequested?: boolean };

// 상태 범례 한 줄. 표 칸과 같은 모양을 작게 보여 준다
export type SlotStatusLegendItem = { status: SlotStatus; label: string; isRequested?: boolean };
