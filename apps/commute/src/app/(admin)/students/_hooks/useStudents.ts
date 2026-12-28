import { useCallback, useState } from 'react';
import { getWorkerDetail, updateWorker, type Worker } from '@/shared/apis/admin/workers';
import loadWorkerList from '../_apis/loadWorkerList';
import { EDITABLE_COLUMNS } from '../_constants/student';

// 근무 인원 목록과 상세보기로 연 근로장학생
export default function useStudents() {
  const [today] = useState(() => new Date());
  const [list, setList] = useState(() => loadWorkerList({ date: today, page: 0 }));
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  const selectedStudent =
    selectedUserId === null ? null : getWorkerDetail({ userId: selectedUserId, date: today });

  const reloadList = (page: number) => setList(loadWorkerList({ date: today, page }));

  const handleDetailClose = useCallback(() => setSelectedUserId(null), []);

  const handleDetailOpen = (userId: number) => {
    setSelectedUserId(userId);
  };

  const handleProfileUpdate = (profile: Worker) => {
    const changes = Object.fromEntries(
      EDITABLE_COLUMNS.filter(({ key }) => profile[key] !== selectedStudent?.[key]).map(
        ({ key }) => [key, profile[key]],
      ),
    );

    updateWorker({ userId: profile.userId, ...changes });
    reloadList(list.page);
  };

  return {
    students: list.workers,
    totalCount: list.totalElements,
    page: list.page,
    totalPages: Math.max(list.totalPages, 1),
    isFirstPage: list.first,
    isLastPage: list.last,
    startNumber: list.page * list.size,
    selectedStudent,
    handlePageChange: reloadList,
    handleDetailOpen,
    handleDetailClose,
    handleProfileUpdate,
  };
}
