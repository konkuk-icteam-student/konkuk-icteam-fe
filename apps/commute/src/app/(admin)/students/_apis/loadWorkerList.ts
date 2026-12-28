import { getWorkerList, type GetWorkerListResponse } from '@/shared/apis/admin/workers';
import { STUDENT_PAGE_SIZE } from '../_constants/student';

type WorkerListQuery = {
  date: Date;
  page: number;
};

/**
 * 근무 인원 목록 한 페이지를 불러옵니다. 지워서 보던 페이지가 사라지면 마지막 페이지를 다시 불러옵니다.
 * @param query 조회 조건
 * @param query.date 기준일
 * @param query.page 페이지 (0부터)
 * @returns 근무 인원 목록 응답
 * @example loadWorkerList({ date: new Date(), page: 0 }).totalElements; // 8
 */
const loadWorkerList = ({ date, page }: WorkerListQuery): GetWorkerListResponse => {
  const request = { date, keyword: '', page, size: STUDENT_PAGE_SIZE };
  const response = getWorkerList(request);
  const lastPage = Math.max(response.totalPages - 1, 0);

  return page > lastPage ? getWorkerList({ ...request, page: lastPage }) : response;
};

export default loadWorkerList;
