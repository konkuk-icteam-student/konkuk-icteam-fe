import { StateChip } from '@konkuk-icteam-fe/design-system/ui';
import type useWorkSchedule from '../../_hooks/useWorkSchedule';

type SlotGroup = ReturnType<typeof useWorkSchedule>['slotGroups'][number];

type SlotRowProps = {
  row: SlotGroup['rows'][number];
};

const SlotRow = ({ row }: SlotRowProps) => (
  <div className='grid grid-cols-[4rem_minmax(0,1fr)_3.2rem] items-center gap-[1.2rem] border-b border-gray-50 px-[0.8rem] py-[0.8rem] last:border-b-0'>
    <time className='font-16-md text-black'>{row.start}</time>
    <div
      className='grid justify-items-start gap-[0.6rem]'
      style={{ gridTemplateColumns: `repeat(${row.cells.length}, max-content)` }}
    >
      {row.cells.map(({ userId, userName, attendance }) =>
        attendance ? (
          <StateChip
            key={userId}
            label={userName}
            tone={attendance.tone}
            title={`${userName} · ${attendance.label}`}
          />
        ) : (
          // 근무하지 않는 칸도 자리는 차지해 사람마다 같은 열에 서게 한다
          <span key={userId} aria-hidden className='invisible'>
            <StateChip label={userName} />
          </span>
        ),
      )}
    </div>
    <span className='caption-12-md text-right text-gray-400'>{`${row.userCount}명`}</span>
  </div>
);

type SlotScheduleListProps = {
  groups: SlotGroup[];
};

export default function SlotScheduleList({ groups }: SlotScheduleListProps) {
  if (groups.length === 0) {
    return (
      <p className='caption-14-md py-[8rem] text-center text-gray-500'>
        이날은 근무 일정이 없습니다.
      </p>
    );
  }

  return (
    <div className='flex flex-col gap-[2.4rem]'>
      {groups.map((group) => (
        <div key={group.label}>
          <p className='font-14-bd mb-[0.8rem] px-[0.6rem] text-black'>{group.label}</p>
          {group.rows.map((row) => (
            <SlotRow key={row.start} row={row} />
          ))}
        </div>
      ))}
    </div>
  );
}
