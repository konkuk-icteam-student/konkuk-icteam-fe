'use client';

import { Dropdown } from '@konkuk-icteam-fe/design-system/ui';
import useApplicationSummary from '../_hooks/useApplicationSummary';
import SubmissionCard from './SubmissionCard';

// 근로신청 요약. 신청을 열기 전에는 빈 상태를, 연 뒤에는 모든 근로장학생의 제출 현황을 보여 준다
export default function ApplicationSummaryPanel() {
  const { month, counts, sortedSubmissions, sortOptions, sortLabel, handleSortChange } =
    useApplicationSummary();

  return (
    <section className='flex h-full flex-col rounded-[1.2rem] border border-gray-50'>
      <h2 className='font-16-bd px-[2.1rem] pt-[2.4rem] pb-[2.1rem] text-black'>
        {`${month}월 근로신청 요약`}
      </h2>
      <div className='mx-[2.1rem] mb-[2rem] flex min-h-0 flex-1 flex-col gap-[1.2rem]'>
        {!counts && (
          <div className='flex flex-1 flex-col items-center justify-center gap-[0.4rem] rounded-[1.2rem] bg-gray-50 px-[1.6rem] text-center'>
            <p className='font-14-bd text-gray-700'>근로신청이 시작되지 않았습니다.</p>
            <p className='caption-12-md text-gray-500'>
              신청 기간을 설정한 뒤 신청 받기를 눌러 시작하세요.
            </p>
          </div>
        )}

        {counts && (
          <>
            <div className='flex items-center justify-between gap-[0.8rem]'>
              <p className='caption-12-md text-gray-500'>
                {`제출 ${counts.submittedCount}명 · 충족 ${counts.metCount}명 · 미충족 ${counts.unmetCount}명`}
              </p>
              <div className='w-[11rem] shrink-0'>
                <Dropdown
                  options={sortOptions}
                  value={sortLabel}
                  onChange={handleSortChange}
                  triggerClassName='caption-12-md justify-end gap-[0.2rem] border-none bg-transparent px-0 text-gray-700'
                  optionClassName='caption-12-md'
                />
              </div>
            </div>

            {sortedSubmissions.length === 0 ? (
              <p className='caption-14-md flex flex-1 items-center justify-center rounded-[1.2rem] bg-gray-50 text-gray-400'>
                신청한 근로장학생이 없습니다.
              </p>
            ) : (
              <ul className='flex min-h-0 flex-1 flex-col gap-[1rem] overflow-y-auto'>
                {sortedSubmissions.map(({ memberId, ...submission }) => (
                  <SubmissionCard key={memberId} {...submission} />
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  );
}
