'use client';

import { useState } from 'react';
import { Dropdown, StateChip } from '@konkuk-icteam-fe/design-system/ui';
import {
  WORK_CHANGE_REQUEST_STATUS,
  WORK_CHANGE_REQUEST_STATUS_THEME,
} from '@/shared/constants/workChangeRequestStatus';
import { formatMonthDayTime } from '@/shared/utils/formatDate';
import type {
  WorkChangeRequest,
  WorkChangeRequestStatusCode,
} from '@/shared/apis/admin/workChangeRequests';
import ScheduleChanges from '../../_components/ScheduleChanges';

const DONE_STATUSES = [WORK_CHANGE_REQUEST_STATUS.APPROVED, WORK_CHANGE_REQUEST_STATUS.REJECTED];
const ALL_LABEL = '전체';
const FILTER_OPTIONS = [
  ALL_LABEL,
  ...DONE_STATUSES.map((code) => WORK_CHANGE_REQUEST_STATUS_THEME[code].label),
];

type ProcessedRequestListProps = {
  requests: WorkChangeRequest[];
};

export default function ProcessedRequestList({ requests }: ProcessedRequestListProps) {
  const [statusCode, setStatusCode] = useState<WorkChangeRequestStatusCode | null>(null);
  const visibleRequests = requests.filter(
    (request) => statusCode === null || request.statusCode === statusCode,
  );

  const handleFilterChange = (label: string) =>
    setStatusCode(
      DONE_STATUSES.find((code) => WORK_CHANGE_REQUEST_STATUS_THEME[code].label === label) ?? null,
    );

  return (
    <section className='flex flex-col gap-[1.2rem]'>
      <div className='w-[12rem] self-end'>
        <Dropdown
          options={FILTER_OPTIONS}
          value={statusCode ? WORK_CHANGE_REQUEST_STATUS_THEME[statusCode].label : ALL_LABEL}
          onChange={handleFilterChange}
        />
      </div>

      {visibleRequests.length === 0 ? (
        <p className='bg-black-1 font-16-rg rounded-[1.2rem] border border-gray-50 py-[6rem] text-center text-gray-500'>
          처리한 요청이 없습니다.
        </p>
      ) : (
        <table className='bg-black-1 w-full table-fixed overflow-hidden rounded-[1.2rem] border border-gray-50'>
          <thead className='caption-12-md bg-gray-50 text-left text-gray-500'>
            <tr>
              <th className='w-[14rem] px-[2rem] py-[1.2rem]'>이름</th>
              <th className='px-[2rem] py-[1.2rem]'>바꾼 근무</th>
              <th className='px-[2rem] py-[1.2rem]'>사유</th>
              <th className='w-[14rem] px-[2rem] py-[1.2rem]'>요청</th>
              <th className='w-[10rem] px-[2rem] py-[1.2rem]'>상태</th>
            </tr>
          </thead>
          <tbody>
            {visibleRequests.map((request) => {
              const status = WORK_CHANGE_REQUEST_STATUS_THEME[request.statusCode];

              return (
                <tr key={request.requestId} className='border-t border-gray-50 align-top'>
                  <td className='font-16-bd px-[2rem] py-[1.6rem] text-black'>
                    {request.userName}
                  </td>
                  <td className='px-[2rem] py-[1.6rem]'>
                    <div className='flex flex-col gap-[0.8rem]'>
                      <ScheduleChanges changes={request} />
                    </div>
                  </td>
                  <td className='caption-14-rg px-[2rem] py-[1.6rem] text-gray-700'>
                    <p>{request.reason}</p>
                    {request.rejectReason && (
                      <p className='text-red mt-[0.8rem]'>{`반려 사유: ${request.rejectReason}`}</p>
                    )}
                  </td>
                  <td className='caption-12-md px-[2rem] py-[1.6rem] text-gray-500'>
                    {formatMonthDayTime(request.requestedAt)}
                  </td>
                  <td className='px-[2rem] py-[1.6rem]'>
                    <StateChip label={status.label} tone={status.tone} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
