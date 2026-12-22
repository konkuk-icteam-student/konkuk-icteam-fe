import type { TodoPeriod } from '@/shared/apis/admin/todos';

export const STUDENT_PAGE_SIZE = 10;

// 아직 채우지 않은 정보는 null로 온다. 빈칸으로 두면 표가 밀려 보여 자리를 채운다
export const EMPTY_STUDENT_TEXT = '-';

export const NO_GRADE_LABEL = '선택 안 함';

export const GRADE_OPTIONS = [NO_GRADE_LABEL, '1학년', '2학년', '3학년', '4학년'];

export const PERIOD_LABELS: Record<TodoPeriod, string> = { MORNING: '오전', AFTERNOON: '오후' };
