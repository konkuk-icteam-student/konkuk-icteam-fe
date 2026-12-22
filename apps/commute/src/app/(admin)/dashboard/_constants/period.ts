import type { TodoPeriod } from '@/shared/apis/admin/todos';

// 업무·근무 시간대와 화면에 쓰는 글자
export const PERIODS: { period: TodoPeriod; label: string }[] = [
  { period: 'MORNING', label: '오전' },
  { period: 'AFTERNOON', label: '오후' },
];

export const PERIOD_LABEL = Object.fromEntries(
  PERIODS.map(({ period, label }) => [period, label]),
) as Record<TodoPeriod, string>;

// 서버가 오전·오후로 따로 주는 값을 시간대로 꺼낼 수 있게 묶는다
export const toPeriodRecord = <T>(morning: T, afternoon: T): Record<TodoPeriod, T> => ({
  MORNING: morning,
  AFTERNOON: afternoon,
});
