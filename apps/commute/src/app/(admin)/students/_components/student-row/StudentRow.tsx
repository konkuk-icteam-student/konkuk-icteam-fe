import { formatYearMonth } from '@/shared/utils/formatDate';
import { MINUTES_PER_HOUR } from '@/shared/utils/time';
import type { WorkerListItem } from '@/shared/apis/admin/workers';
import { ArrowButton } from '@/shared/ui';
import { STUDENT_COLUMNS } from '../../_constants/student';

type StudentRowProps = {
  student: WorkerListItem;
  number: number;
  onDetailOpen: (userId: number) => void;
};

export default function StudentRow({ student, number, onDetailOpen }: StudentRowProps) {
  const isMonthWorker = student.monthlyLimitMinutes > 0;

  const cell = {
    number,
    name: student.name,
    studentId: student.studentId ?? '-',
    department: student.department ?? '-',
    grade: student.grade ? `${student.grade}학년` : '-',
    phoneNumber: student.phoneNumber ?? '-',
    workStartDate: formatYearMonth(student.workStartDate),
    workedTime: isMonthWorker
      ? `${student.monthlyWorkedMinutes / MINUTES_PER_HOUR}시간 / ${student.monthlyLimitMinutes / MINUTES_PER_HOUR}시간`
      : '-',
    late: isMonthWorker ? `${student.lateCount}회 (${student.lateMinutes}분)` : '-',
    changeRequest: isMonthWorker
      ? `총 ${student.totalChangeRequestCount}건 (승인 ${student.approvedChangeRequestCount}건)`
      : '-',
  };

  return (
    <tr className='h-[4.8rem] whitespace-nowrap'>
      {STUDENT_COLUMNS.map(({ key }) => (
        <td key={key} title={String(cell[key])} className='truncate px-[1.2rem] align-middle'>
          {cell[key]}
        </td>
      ))}
      <td className='px-[1.2rem] align-middle'>
        <ArrowButton
          direction='right'
          size='medium'
          aria-label='학생 상세보기'
          className='mx-auto'
          onClick={() => onDetailOpen(student.userId)}
        />
      </td>
    </tr>
  );
}
