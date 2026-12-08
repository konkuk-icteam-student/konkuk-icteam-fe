import type { ApiJson } from '@/app/(student)/_apis/common';
import type { Worker } from '../workers';

// 같은 조직의 모든 근로장학생 (서버가 보낼 JSON 모양). 정보 수정은 여기에 바로 반영된다
export const WORKERS_MOCK: ApiJson<Worker>[] = [
  {
    userId: 1,
    name: '홍길동',
    studentId: '202312345',
    department: '컴퓨터공학부',
    grade: 3,
    phoneNumber: '010-1234-5678',
    email: 'gildong@konkuk.ac.kr',
    workStartDate: '2025-03-01',
  },
  {
    userId: 2,
    name: '김민지',
    studentId: '202211111',
    department: '경영학과',
    grade: 4,
    phoneNumber: '010-2222-3333',
    email: 'minji@konkuk.ac.kr',
    workStartDate: '2024-09-01',
  },
  {
    userId: 3,
    name: '이서준',
    studentId: '202422222',
    department: '전자공학부',
    grade: 2,
    phoneNumber: '010-4444-5555',
    email: 'seojun@konkuk.ac.kr',
    workStartDate: '2026-03-01',
  },
  {
    userId: 4,
    name: '박지우',
    studentId: '202133333',
    department: '미디어커뮤니케이션학과',
    grade: 4,
    phoneNumber: null,
    email: 'jiwoo@konkuk.ac.kr',
    workStartDate: '2024-03-01',
  },
  {
    userId: 5,
    name: '최유나',
    studentId: '202344444',
    department: '산업디자인학과',
    grade: 3,
    phoneNumber: '010-6666-7777',
    email: 'yuna@konkuk.ac.kr',
    workStartDate: '2025-09-01',
  },
  {
    userId: 6,
    name: '정하준',
    studentId: '202255555',
    department: '경제학과',
    grade: 3,
    phoneNumber: '010-8888-9999',
    email: 'hajun@konkuk.ac.kr',
    workStartDate: '2025-03-01',
  },
  {
    userId: 7,
    name: '강서연',
    studentId: '202466666',
    department: '응용통계학과',
    grade: 1,
    phoneNumber: '010-1111-2222',
    email: 'seoyeon@konkuk.ac.kr',
    workStartDate: '2026-09-01',
  },
  {
    userId: 9,
    name: '한지민',
    studentId: '202377777',
    department: '국어국문학과',
    grade: 2,
    phoneNumber: '010-3333-4444',
    email: 'jimin@konkuk.ac.kr',
    workStartDate: '2025-09-01',
  },
  {
    userId: 10,
    name: '오태윤',
    studentId: '202288888',
    department: '기계공학부',
    grade: 4,
    phoneNumber: '010-4444-5555',
    email: 'taeyun@konkuk.ac.kr',
    workStartDate: '2024-03-01',
  },
  {
    userId: 11,
    name: '신예린',
    studentId: '202499999',
    department: '미디어커뮤니케이션학과',
    grade: 1,
    phoneNumber: '010-5555-6666',
    email: 'yerin@konkuk.ac.kr',
    workStartDate: '2026-03-01',
  },
  {
    userId: 12,
    name: '문건우',
    studentId: '202310101',
    department: '산업공학과',
    grade: 3,
    phoneNumber: '010-6666-7777',
    email: 'gunwoo@konkuk.ac.kr',
    workStartDate: '2025-03-01',
  },
  {
    userId: 8,
    name: '윤도현',
    studentId: null,
    department: null,
    grade: null,
    phoneNumber: null,
    email: null,
    workStartDate: '2025-09-01',
  },
];

/**
 * GET /api/v1/admin/members/search?keyword= 목업. 이름 부분 일치이고, 빈 검색어는 아무도 찾지 않습니다.
 * @param keyword 이름 일부
 * @returns 찾은 근로학생 JSON
 * @example searchMembersMock('길').members[0]; // { memberId: 1, name: '홍길동', department: '컴퓨터공학부', studentId: '202312345' }
 */
export const searchMembersMock = (keyword: string) => {
  const trimmedKeyword = keyword.trim();

  return {
    members: trimmedKeyword
      ? WORKERS_MOCK.filter(({ name }) => name.includes(trimmedKeyword)).map(
          ({ userId, name, department, studentId }) => ({
            memberId: userId,
            name,
            department,
            studentId,
          }),
        )
      : [],
  };
};
