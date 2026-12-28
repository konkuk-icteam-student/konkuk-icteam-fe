'use client';

import { searchWorkers } from '@/shared/apis/admin/members';
import { useToast } from '@/shared/hooks/useToast';
import { ArrowButton, WorkerSearch } from '@/shared/ui';
import type { Worker } from '@/shared/apis/admin/workers';
import { StudentDetailDrawer, StudentRow } from './_components';
import useStudents from './_hooks/useStudents';
import { STUDENT_COLUMNS } from './_constants/student';

export default function PageClient() {
  const students = useStudents();
  const { showToast, toast } = useToast();

  const handleProfileUpdate = (profile: Worker) => {
    students.handleProfileUpdate(profile);
    showToast('근로장학생 정보를 수정했어요.');
  };

  return (
    <div className='flex flex-col gap-[4rem]'>
      <WorkerSearch
        placeholder='이름을 검색하세요.'
        search={searchWorkers}
        onSelect={({ memberId }) => students.handleDetailOpen(memberId)}
        className='w-[40rem] self-end'
      />
      <div className='caption-14-rg w-full overflow-x-auto'>
        <table className='w-full min-w-[130rem] table-fixed border-collapse text-center'>
          <thead>
            <tr className='border-b-2 border-gray-50'>
              {STUDENT_COLUMNS.map(({ key, label, className }) => (
                <th
                  key={key}
                  scope='col'
                  className={`caption-14-md px-[1.2rem] pb-[1rem] whitespace-nowrap ${className}`}
                >
                  {label}
                </th>
              ))}
              <th scope='col' className='caption-14-md w-[7.7rem] px-[1.2rem]'>
                상세보기
              </th>
            </tr>
          </thead>
          <tbody className='divide-y divide-gray-50 border-b border-gray-50 text-gray-700'>
            {students.students.map((student, index) => (
              <StudentRow
                key={student.userId}
                student={student}
                number={students.startNumber + index + 1}
                onDetailOpen={students.handleDetailOpen}
              />
            ))}
          </tbody>
        </table>
      </div>
      <div className='flex items-center gap-[1.2rem] self-end'>
        <ArrowButton
          direction='left'
          size='medium'
          aria-label='이전 페이지'
          disabled={students.isFirstPage}
          onClick={() => students.handlePageChange(students.page - 1)}
        />
        <span className='font-16-rg text-black'>
          <strong className='font-bold'>{students.page + 1}</strong>
          {`/${students.totalPages}`}
        </span>
        <ArrowButton
          direction='right'
          size='medium'
          aria-label='다음 페이지'
          disabled={students.isLastPage}
          onClick={() => students.handlePageChange(students.page + 1)}
        />
      </div>
      <StudentDetailDrawer
        key={students.selectedStudent?.userId}
        student={students.selectedStudent}
        onClose={students.handleDetailClose}
        onUpdate={handleProfileUpdate}
      />
      {toast}
    </div>
  );
}
