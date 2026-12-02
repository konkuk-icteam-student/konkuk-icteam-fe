import { getWorkApplicationMock } from '@/app/(admin)/_apis/mock/workApplications';

/**
 * 그 달 근로신청 기준 목업을 얻습니다. 관리자가 신청을 연(기준을 저장한) 달만 있습니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 기준 JSON. 열지 않은 달이면 undefined
 * @example getWorkApplicationSettingsMock(2026, 11)?.settings.weeklyMaxHours; // 15
 */
export const getWorkApplicationSettingsMock = (year: number, month: number) => {
  const saved = getWorkApplicationMock(year, month);

  return saved ? { settings: saved.settings } : undefined;
};
