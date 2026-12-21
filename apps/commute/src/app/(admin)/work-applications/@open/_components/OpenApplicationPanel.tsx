'use client';

import { Fragment, useId } from 'react';
import { Button, ConfirmModal, Input } from '@konkuk-icteam-fe/design-system/ui';
import ApplicationCard from '../../_components/ApplicationCard';
import useWorkApplicationForm from '../_hooks/useWorkApplicationForm';
import ApplyPeriodSection from './ApplyPeriodSection';
import FieldLayout from './FieldLayout';
import { UnavailableDatesSection, UnavailableTimeRangesSection } from './UnavailableSections';

const LIMIT_BOUNDS = [
  { bound: 'min', label: '최소' },
  { bound: 'max', label: '최대' },
] as const;

// 근로신청 열기
export default function OpenApplicationPanel() {
  const hoursLimitErrorId = useId();
  const maxWorkersErrorId = useId();
  const {
    handleSubmitForm,
    handleConfirmSubmit,
    handleCancel,
    isConfirmOpen,
    setIsConfirmOpen,
    isOpened,
    yearMonth,
    copy,
    errors,
    formData,
    formHandlers,
  } = useWorkApplicationForm();
  const hoursLimitRows = [
    {
      label: '주간',
      name: 'weeklyHoursLimit',
      limit: formData.weeklyHoursLimit,
      error: errors.weeklyHoursLimit,
    },
    {
      label: '월간',
      name: 'monthlyHoursLimit',
      limit: formData.monthlyHoursLimit,
      error: errors.monthlyHoursLimit,
    },
  ] as const;

  return (
    <>
      <ApplicationCard
        footer={
          <>
            {isOpened && (
              <Button
                display='inline'
                size='medium'
                color='gray'
                tone='subtle_2'
                className='w-[14rem]'
                onClick={handleCancel}
              >
                취소
              </Button>
            )}
            <Button
              display='inline'
              size='medium'
              color='blue'
              className='w-[14rem]'
              onClick={() => void handleSubmitForm()}
            >
              {copy.submitLabel}
            </Button>
          </>
        }
      >
        <div className='grid grid-cols-2 gap-x-[4rem]'>
          <div className='flex flex-col gap-[3.2rem]'>
            <ApplyPeriodSection
              value={formData.applyDate}
              errors={errors.applyDate}
              onChange={formHandlers.handleApplyDateChange}
            />

            <FieldLayout
              title='근로시간 기준'
              errorId={hoursLimitErrorId}
              errorMessage={hoursLimitRows
                .map(({ label, error }) => {
                  const message = error?.min?.message ?? error?.max?.message ?? error?.message;
                  return message && `${label} ${message}`;
                })
                .find(Boolean)}
            >
              <div className='grid grid-cols-[3.2rem_1fr_auto_1fr_auto] items-center gap-x-[0.8rem] gap-y-[0.8rem]'>
                {hoursLimitRows.map(({ label, name, limit, error }) => (
                  <Fragment key={label}>
                    <span className='caption-14-md text-gray-700'>{label}</span>
                    {LIMIT_BOUNDS.map(({ bound, label: boundLabel }) => (
                      <Fragment key={bound}>
                        {bound === 'max' && <span className='caption-14-md text-gray-500'>~</span>}
                        <Input
                          type='number'
                          min={0}
                          aria-label={`${label} ${boundLabel}`}
                          placeholder={boundLabel}
                          hasError={error?.[bound] !== undefined || error?.message !== undefined}
                          aria-describedby={hoursLimitErrorId}
                          value={limit[bound] ?? ''}
                          onChange={(event) =>
                            formHandlers.handleHoursLimitChange(name, bound, event.target.value)
                          }
                        />
                      </Fragment>
                    ))}
                    <span className='caption-14-md text-gray-500'>시간</span>
                  </Fragment>
                ))}
              </div>
            </FieldLayout>
            <FieldLayout
              title='동시 근무 최대 인원'
              errorId={maxWorkersErrorId}
              errorMessage={errors.maxWorkers?.message}
            >
              <div className='flex items-center gap-[0.8rem]'>
                <div className='w-[12rem]'>
                  <Input
                    type='number'
                    min={0}
                    aria-label='동시 근무 최대 인원'
                    placeholder='4'
                    hasError={errors.maxWorkers !== undefined}
                    aria-invalid={errors.maxWorkers !== undefined}
                    aria-describedby={maxWorkersErrorId}
                    value={formData.maxWorkers ?? ''}
                    onChange={(event) => formHandlers.handleMaxWorkersChange(event.target.value)}
                  />
                </div>
                <span className='caption-14-md text-gray-500'>명</span>
              </div>
            </FieldLayout>
          </div>

          <div className='flex flex-col gap-[3.2rem]'>
            <UnavailableDatesSection
              yearMonth={yearMonth}
              value={formData.unavailableDates}
              onChange={formHandlers.handleUnavailableDatesChange}
            />
            <UnavailableTimeRangesSection
              value={formData.unavailableTimeRanges}
              onChange={formHandlers.handleUnavailableTimeRangesChange}
            />
          </div>
        </div>
      </ApplicationCard>

      <ConfirmModal
        open={isConfirmOpen}
        handleOpenChange={setIsConfirmOpen}
        title={copy.confirmTitle(yearMonth.month)}
        description={copy.confirmDescription}
        buttons={[
          { label: '이전', tone: 'subtle_2', color: 'gray', size: 'medium' },
          {
            label: copy.confirmLabel,
            color: 'blue',
            size: 'medium',
            onClick: () => void handleConfirmSubmit(),
          },
        ]}
      />
    </>
  );
}
