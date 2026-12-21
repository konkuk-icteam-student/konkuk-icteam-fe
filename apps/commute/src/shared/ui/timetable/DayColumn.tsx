import { SLOT_MINUTES } from '@/shared/constants/slot';
import { SLOT_STATUS } from '@/shared/constants/slotStatus';
import { convertMinutesToTime, convertTimeToMinutes } from '@/shared/utils/time';
import { TIME_TABLE_MODE } from './constants';
import SlotCell from './SlotCell';
import type { TimeTableCell, TimeTableDay } from './types';

type DayColumnProps = {
  day: TimeTableDay;
  cells: TimeTableCell[];
};

const SLOT_HEIGHT_REM = 2.8;
const SLOT_GAP_REM = 0.4;

// 보기 전용
const checkMergeable = (cell: TimeTableCell) =>
  cell.mode === TIME_TABLE_MODE.READ && cell.status === SLOT_STATUS.MY_SCHEDULE && !cell.occupancy;

const getStartTime = (cell: TimeTableCell) => cell.key.slice(-5);

type CellGroup = { type: 'cell'; cell: TimeTableCell } | { type: 'block'; cells: TimeTableCell[] };

const groupCells = (cells: TimeTableCell[]) =>
  cells.reduce<CellGroup[]>((groups, cell) => {
    const lastGroup = groups.at(-1);

    if (!checkMergeable(cell)) return [...groups, { type: 'cell', cell }];
    if (lastGroup?.type === 'block') {
      lastGroup.cells.push(cell);
      return groups;
    }

    return [...groups, { type: 'block', cells: [cell] }];
  }, []);

// 요일 한 칸: 요일 이름과 날짜, 그 아래로 하루치 슬롯
export default function DayColumn({ day, cells }: DayColumnProps) {
  return (
    <div className='flex flex-1 flex-col items-center'>
      <span className='caption-14-bd text-black'>{day.label}</span>
      <span className='caption-11-md text-gray-400'>{day.dateLabel}</span>
      <div className='flex w-full flex-col items-center gap-[0.4rem] pt-[0.8rem]'>
        {groupCells(cells).map((group) =>
          group.type === 'cell' ? (
            <SlotCell key={group.cell.key} cell={group.cell} />
          ) : (
            <WorkBlock key={group.cells[0]!.key} cells={group.cells} />
          ),
        )}
      </div>
    </div>
  );
}

// 이어진 내 근무 하나
const WorkBlock = ({ cells }: { cells: TimeTableCell[] }) => {
  const start = getStartTime(cells[0]!);
  const end = convertMinutesToTime(
    convertTimeToMinutes(getStartTime(cells.at(-1)!)) + SLOT_MINUTES,
  );
  const height = cells.length * SLOT_HEIGHT_REM + (cells.length - 1) * SLOT_GAP_REM;

  return (
    <div
      className='caption-10-md text-black-1 flex w-full flex-col rounded-[0.6rem] bg-black px-[0.5rem] py-[0.4rem]'
      style={{ height: `${height}rem` }}
    >
      <span>{start}</span>
      <span>{`– ${end}`}</span>
    </div>
  );
};
