import type { Organization } from '../organizations';

// 근무 부서 목록 (서버가 보낼 JSON 모양)
const ORGANIZATIONS_MOCK: Organization[] = [
  { organizationId: 1, name: '정보운영팀' },
  { organizationId: 2, name: '장학관리팀' },
  { organizationId: 3, name: '도서관' },
  { organizationId: 4, name: '학생지원팀' },
];

export default ORGANIZATIONS_MOCK;
