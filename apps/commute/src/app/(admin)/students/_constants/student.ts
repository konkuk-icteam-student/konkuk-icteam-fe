import type { UpdateWorkerRequest } from '@/shared/apis/admin/workers';

export const STUDENT_PAGE_SIZE = 10;

export const NO_GRADE_LABEL = '선택 안 함';

export const GRADE_OPTIONS = [NO_GRADE_LABEL, '1학년', '2학년', '3학년', '4학년'];

type StudentColumn =
  | {
      key: keyof Omit<UpdateWorkerRequest, 'userId'>;
      label: string;
      className: string;
      editable: true;
      type?: 'tel';
      placeholder?: string;
    }
  | {
      key: 'number' | 'workStartDate' | 'workedTime' | 'late' | 'changeRequest';
      label: string;
      className: string;
      editable?: undefined;
    };

// 근로장학생 목록 표의 열. editable인 항목은 정보 수정 폼에서 바꿀 수 있다
export const STUDENT_COLUMNS: StudentColumn[] = [
  { key: 'number', label: '번호', className: 'w-[5.6rem]' },
  { key: 'name', label: '성명', className: 'w-[10rem]', editable: true },
  { key: 'studentId', label: '학번', className: 'w-[11.6rem]', editable: true },
  { key: 'department', label: '학과', className: 'w-[18rem]', editable: true },
  { key: 'grade', label: '학년', className: 'w-[7rem]', editable: true },
  {
    key: 'phoneNumber',
    label: '연락처',
    className: 'w-[14.6rem]',
    editable: true,
    type: 'tel',
    placeholder: '010-0000-0000',
  },
  { key: 'workStartDate', label: '근로시작', className: 'w-[9.6rem]' },
  { key: 'workedTime', label: '이번달 누적 근로시간', className: 'w-[17.6rem]' },
  { key: 'late', label: '지각 횟수 (시간)', className: 'w-[13.6rem]' },
  { key: 'changeRequest', label: '수정요청', className: 'w-[14.4rem]' },
];

export const EDITABLE_COLUMNS = STUDENT_COLUMNS.filter((column) => column.editable === true);
