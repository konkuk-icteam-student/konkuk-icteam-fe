import { convertTimeToMinutes } from '@/shared/utils/time';
import type { ScheduleDay } from '../_types/schedule';

type WorkerTimeRange = {
  dateKey: string;
  start: string;
  end: string;
  minutes: number;
};

export default function useWorkerWeekTime(days: ScheduleDay[], userId: number) {
  const ranges = days.flatMap(({ dateKey, cells }) =>
    cells
      .filter(({ users }) => users.some((user) => user.userId === userId))
      .reduce<WorkerTimeRange[]>((merged, { start, end }) => {
        const last = merged.at(-1);
        const minutes = convertTimeToMinutes(end) - convertTimeToMinutes(start);
        if (last?.end === start)
          return [...merged.slice(0, -1), { ...last, end, minutes: last.minutes + minutes }];

        return [...merged, { dateKey, start, end, minutes }];
      }, []),
  );

  return {
    ranges,
    totalMinutes: ranges.reduce((sum, { minutes }) => sum + minutes, 0),
  };
}
