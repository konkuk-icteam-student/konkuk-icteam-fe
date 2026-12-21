import { useState } from 'react';
import { addMonths, startOfMonth } from '@konkuk-icteam-fe/design-system/date';
import toYearMonth from '../../_utils/yearMonth';

export default function useViewMonth(today: Date) {
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(today));
  const { year, month } = toYearMonth(viewMonth);

  const moveMonth = (delta: number) => setViewMonth((prev) => addMonths(prev, delta));

  return {
    viewMonth,
    year,
    month,
    canMoveNext: viewMonth < startOfMonth(today),
    moveMonth,
  };
}
