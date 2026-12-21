'use client';

import { useId, useState } from 'react';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { Button } from '@konkuk-icteam-fe/design-system/ui';
import { convertDateToTime } from '@/shared/utils/time';
import { ATTENDANCE_STATUS_DOT, WORK_STATUS_CHIP } from '../../_constants/attendance';
import usePopover from '../../_hooks/usePopover';
import type { AttendanceStatus, DailyAttendanceSchedule } from '@/shared/apis/admin/attendances';

const ATTENDANCE_STATUSES = Object.keys(ATTENDANCE_STATUS_DOT) as AttendanceStatus[];

type AttendanceStatusFormProps = {
  currentStatus: AttendanceStatus;
  onSubmit: (status: AttendanceStatus) => void;
  onCancel: () => void;
};

// 팝오버가 열릴 때마다 새로 그려져서, 고른 값이 지금 상태에서 다시 시작한다
const AttendanceStatusForm = ({ currentStatus, onSubmit, onCancel }: AttendanceStatusFormProps) => {
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);
  const groupName = useId();

  return (
    <form
      className='flex flex-col gap-[1.2rem]'
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(selectedStatus);
      }}
    >
      <fieldset className='flex flex-col gap-[0.4rem]'>
        <legend className='sr-only'>출근 상태</legend>
        {ATTENDANCE_STATUSES.map((status) => (
          <label
            key={status}
            className='flex cursor-pointer items-center gap-[1rem] rounded-[0.6rem] px-[0.4rem] py-[0.6rem] hover:bg-gray-50'
          >
            <input
              type='radio'
              name={groupName}
              checked={selectedStatus === status}
              className='accent-blue h-[1.8rem] w-[1.8rem]'
              onChange={() => setSelectedStatus(status)}
            />
            <span
              aria-hidden
              className={cn(
                'h-[0.6rem] w-[0.6rem] rounded-full',
                ATTENDANCE_STATUS_DOT[status].dotClassName,
              )}
            />
            <span className='caption-14-md text-black'>{ATTENDANCE_STATUS_DOT[status].label}</span>
          </label>
        ))}
      </fieldset>
      <div className='grid grid-cols-2 gap-[0.8rem]'>
        <Button size='medium' tone='subtle_2' color='gray' onClick={onCancel}>
          취소
        </Button>
        <Button
          type='submit'
          size='medium'
          color='blue'
          disabled={selectedStatus === currentStatus}
        >
          저장
        </Button>
      </div>
    </form>
  );
};

type AttendanceStatusPopoverProps = {
  name: string;
  schedule: DailyAttendanceSchedule;
  onStatusChange: (workScheduleId: number, status: AttendanceStatus) => void;
};

// 근무 상태 색 칩. 출근 상태를 점으로 달고, 누르면 출근 상태를 바꾸는 팝오버를 연다
export default function AttendanceStatusPopover({
  name,
  schedule,
  onStatusChange,
}: AttendanceStatusPopoverProps) {
  const { workScheduleId, startTime, endTime, workStatus, attendanceStatus, checkInAt } = schedule;
  const panelId = useId();
  const { isOpen, areaRef, triggerRef, panelRef, handleToggle, handleClose } =
    usePopover<HTMLDivElement>();

  const workChip = WORK_STATUS_CHIP[workStatus];
  const attendance = attendanceStatus ? ATTENDANCE_STATUS_DOT[attendanceStatus] : null;
  const checkInLabel = checkInAt ? `${convertDateToTime(checkInAt)} 출근` : '출근 기록 없음';
  const statusLabel = attendance ? `${attendance.label} · ${checkInLabel}` : '출근 전';

  const handleSubmit = (status: AttendanceStatus) => {
    onStatusChange(workScheduleId, status);
    handleClose();
  };

  return (
    <div ref={areaRef} className='relative'>
      <button
        ref={triggerRef}
        type='button'
        aria-haspopup='dialog'
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={`${name} · ${workChip.label} · ${statusLabel}`}
        className={cn(
          'caption-12-md inline-flex min-w-[5.2rem] cursor-pointer items-center gap-[0.4rem] rounded-[0.3rem] px-[0.5rem] py-[0.2rem]',
          workChip.className,
          isOpen && 'outline-1 outline-current',
        )}
        onClick={handleToggle}
      >
        {name}
        {attendance && (
          <span
            aria-hidden
            className={cn('h-[0.6rem] w-[0.6rem] rounded-full', attendance.dotClassName)}
          />
        )}
      </button>

      {isOpen && (
        <div
          ref={panelRef}
          id={panelId}
          role='dialog'
          aria-label={`${name} 출근 상태`}
          className='bg-black-1 absolute top-[calc(100%+0.8rem)] left-0 z-30 flex w-[32rem] flex-col gap-[1.2rem] rounded-[1.2rem] p-[1.6rem] shadow-[0_0_12px_0_rgba(69,66,90,0.14)] data-[side=top]:top-auto data-[side=top]:bottom-[calc(100%+0.8rem)]'
        >
          <div className='flex flex-col gap-[0.4rem] border-b border-gray-50 pb-[1.2rem]'>
            <p className='flex items-baseline gap-[0.8rem]'>
              <span className='font-18-bd text-black'>{name}</span>
              <span className='caption-14-md text-gray-500'>{`${startTime} - ${endTime}`}</span>
            </p>
            <p className='caption-12-md flex items-center gap-[0.6rem] text-gray-500'>
              지금 상태
              {attendance && (
                <span
                  aria-hidden
                  className={cn('h-[0.6rem] w-[0.6rem] rounded-full', attendance.dotClassName)}
                />
              )}
              <span className='text-black'>{statusLabel}</span>
            </p>
          </div>

          {attendanceStatus ? (
            <AttendanceStatusForm
              currentStatus={attendanceStatus}
              onSubmit={handleSubmit}
              onCancel={handleClose}
            />
          ) : (
            <>
              <p className='caption-12-md text-gray-500'>
                근무가 시작되면 출근 상태를 바꿀 수 있어요.
              </p>
              <Button size='medium' tone='subtle_2' color='gray' onClick={handleClose}>
                닫기
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
