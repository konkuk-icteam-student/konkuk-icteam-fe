import { ArrowButton } from '@/shared/ui';
import { MINUTES_PER_HOUR } from '@/shared/utils/time';
import type { Worker } from '@/shared/apis/admin/workers';
import useWorkLedger from '../../_hooks/useWorkLedger';
import LedgerTable from './LedgerTable';
import StatCard from './StatCard';

type WorkedTimeCardProps = {
  label: string;
  workedMinutes: number;
  // 0이면 그 기간 근로학생이 아니다
  limitMinutes: number;
};

const WorkedTimeCard = ({ label, workedMinutes, limitMinutes }: WorkedTimeCardProps) => (
  <StatCard
    label={label}
    value={`${workedMinutes / MINUTES_PER_HOUR}시간`}
    caption={limitMinutes > 0 ? `/ 최대 ${limitMinutes / MINUTES_PER_HOUR}시간` : '-'}
  />
);

type WorkLedgerTabProps = {
  student: Pick<Worker, 'userId' | 'name' | 'workStartDate'>;
};

export default function WorkLedgerTab({ student }: WorkLedgerTabProps) {
  const ledger = useWorkLedger(student);

  return (
    <>
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-[1.2rem]'>
          <ArrowButton
            direction='left'
            aria-label='이전 달'
            className='h-[2.8rem] w-[2.8rem]'
            disabled={ledger.isPrevMonthDisabled}
            onClick={() => ledger.handleMonthMove(-1)}
          />
          <h3 className='font-16-bd text-black'>{`${ledger.year}년 ${ledger.month}월`}</h3>
          <ArrowButton
            direction='right'
            aria-label='다음 달'
            className='h-[2.8rem] w-[2.8rem]'
            disabled={ledger.isNextMonthDisabled}
            onClick={() => ledger.handleMonthMove(1)}
          />
        </div>
        {ledger.breakTimeRanges.length > 0 && (
          <span className='caption-12-md text-gray-400'>
            {`휴게 ${ledger.breakTimeRanges.map(({ start, end }) => `${start} - ${end}`).join(', ')}`}
          </span>
        )}
      </div>

      <dl className='flex gap-[1.2rem]'>
        {ledger.isCurrentMonth && (
          <WorkedTimeCard
            label='이번주 누적 근무시간'
            workedMinutes={ledger.weeklyWorkedMinutes}
            limitMinutes={ledger.weeklyLimitMinutes}
          />
        )}
        <WorkedTimeCard
          label={ledger.isCurrentMonth ? '이번달 누적 근무시간' : `${ledger.month}월 누적 근무시간`}
          workedMinutes={ledger.monthlyWorkedMinutes}
          limitMinutes={ledger.monthlyLimitMinutes}
        />
      </dl>

      <section className='flex flex-col gap-[1.2rem] rounded-[1.2rem] border border-gray-50 p-[1.6rem]'>
        <h3 className='caption-14-bd text-center text-black'>
          {`교내근로장학생 근로대장 (${ledger.year}년 ${ledger.month}월)`}
        </h3>
        <p className='caption-12-md text-right text-gray-700'>{`성명 : ${student.name}`}</p>
        <LedgerTable rows={ledger.rows} />
        <dl className='caption-14-bd flex items-center justify-end gap-[2.4rem] pt-[0.4rem] pr-[0.4rem] text-black'>
          <dt>월 총 근로시간</dt>
          <dd>{`${ledger.totalWorkedMinutes / MINUTES_PER_HOUR}시간`}</dd>
        </dl>
      </section>
    </>
  );
}
