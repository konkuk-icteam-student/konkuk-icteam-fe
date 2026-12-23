import type { MyPage } from '../../student/mypage';
import { WORKERS_MOCK } from '../admin/workers';
import { getMyNameMock, MY_USER_ID } from './me';

// 학번·학과는 관리자 근로장학생 목업에서 읽는다. 관리자 화면에서 고친 값이 그대로 보인다
export const getMyPageMock = (): MyPage => {
  const worker = WORKERS_MOCK.find(({ userId }) => userId === MY_USER_ID);

  return {
    userName: getMyNameMock(),
    roleName: '학생',
    organizationName: '건국대학교 정보운영팀',
    department: worker?.department ?? null,
    studentId: worker?.studentId ?? null,
  };
};
