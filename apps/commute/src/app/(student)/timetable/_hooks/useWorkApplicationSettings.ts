import { useState } from 'react';

import { getWorkApplicationSettings } from '@/app/(student)/_apis/workApplications';

// 그 달 근로 기준. 화면에 들어올 때 한 번만 불러오고, 시간표 새로고침과 상관없이 그대로 쓴다
export const useWorkApplicationSettings = (year: number, month: number) => {
  const [settings] = useState(() => getWorkApplicationSettings({ year, month }).settings);

  return settings;
};
