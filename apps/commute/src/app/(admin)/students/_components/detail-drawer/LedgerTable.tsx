import { PERIOD_LABEL } from '@/shared/constants/period';
import { formatMonthDay, formatWeekday } from '@/shared/utils/formatDate';
import { MINUTES_PER_HOUR } from '@/shared/utils/time';
import type { WorkLedgerRow } from '@/shared/utils/workerShift';

const LEDGER_COLUMNS = [
  { key: 'date', label: '일자', className: 'w-[7rem]' },
  { key: 'weekday', label: '요일', className: 'w-[4.4rem]' },
  { key: 'period', label: '오전/오후', className: 'w-[7rem]' },
  { key: 'start', label: '시작시간', className: 'w-[7.6rem]' },
  { key: 'end', label: '종료시간', className: 'w-[7.6rem]' },
  { key: 'workedTime', label: '근무시간', className: 'w-[4.6rem]' },
] as const;

type LedgerTableProps = {
  rows: WorkLedgerRow[];
};

export default function LedgerTable({ rows }: LedgerTableProps) {
  return (
    <table className='w-full table-fixed border-collapse text-center'>
      <thead>
        <tr className='border-b border-gray-400'>
          {LEDGER_COLUMNS.map(({ key, label, className }) => (
            <th
              key={key}
              scope='col'
              className={`caption-12-md py-[0.8rem] text-black ${className}`}
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className='caption-14-rg divide-y divide-gray-50 border-b border-gray-50 text-gray-700'>
        {rows.length === 0 && (
          <tr>
            <td colSpan={LEDGER_COLUMNS.length} className='py-[1.6rem] text-gray-400'>
              이 달에 근무 완료한 기록이 없어요.
            </td>
          </tr>
        )}
        {rows.map(({ date, period, start, end, workedMinutes }) => {
          const cell = {
            date: formatMonthDay(date),
            weekday: formatWeekday(date),
            period: PERIOD_LABEL[period],
            start,
            end,
            workedTime: workedMinutes / MINUTES_PER_HOUR,
          };

          return (
            <tr key={`${date.getTime()}-${start}`}>
              {LEDGER_COLUMNS.map(({ key }) => (
                <td key={key} className='py-[1rem]'>
                  {cell[key]}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
