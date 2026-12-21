import type { AttendanceMember, GetAttendanceSummaryResponse } from '../../_apis/attendances';

type AttendanceSummaryCardsProps = {
  summary: GetAttendanceSummaryResponse;
};

// 그날 근로 현황 요약. 근무 중 · 출근 예정 · 지각/결근 · 업무 현황
export default function AttendanceSummaryCards({ summary }: AttendanceSummaryCardsProps) {
  const toNames = (members: AttendanceMember[]) =>
    members.length > 0 ? members.map(({ name }) => name).join(' · ') : '없음';
  const { completedCount, totalCount } = summary.taskProgress;

  const cards = [
    {
      label: '근무 중',
      value: `${summary.currentWorkingCount}명`,
      detail: toNames(summary.currentWorkingUsers),
    },
    {
      label: '출근 예정',
      value: `${summary.expectedWorkingCount}명`,
      detail: toNames(summary.expectedWorkingUsers),
    },
    {
      label: '지각 / 결근',
      value: `${summary.lateOrAbsentCount}명`,
      detail: toNames(summary.lateOrAbsentUsers),
    },
    {
      label: '업무 현황',
      value: `${completedCount}/${totalCount}`,
      detail: `남은 업무 ${totalCount - completedCount}건`,
    },
  ];

  return (
    <ul aria-label='근로 현황 요약' className='grid grid-cols-4 gap-[1.6rem]'>
      {cards.map(({ label, value, detail }) => (
        <li
          key={label}
          className='flex min-w-0 flex-col gap-[0.4rem] rounded-[1.2rem] border border-gray-50 px-[2.4rem] py-[2rem]'
        >
          <span className='caption-14-md text-gray-500'>{label}</span>
          <strong className='title-20-bd text-black'>{value}</strong>
          <span title={detail} className='caption-12-md truncate text-gray-500'>
            {detail}
          </span>
        </li>
      ))}
    </ul>
  );
}
