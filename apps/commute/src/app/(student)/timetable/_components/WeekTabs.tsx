import { Tabs } from '@konkuk-icteam-fe/design-system/ui';
import type { TableWeek } from '../_hooks';

type WeekTabsProps = {
  tableWeek: TableWeek;
};

export default function WeekTabs({ tableWeek }: WeekTabsProps) {
  const weeks = Array.from({ length: tableWeek.weekCount }, (_, index) => `${index + 1}`);
  const activeWeek = `${tableWeek.week}`;

  return (
    <Tabs className='bg-transparent'>
      <Tabs.List activeValue={activeWeek} className='px-0' aria-label='주차'>
        {weeks.map((week) => (
          <Tabs.Item
            key={week}
            as='button'
            type='button'
            value={week}
            activeValue={activeWeek}
            className='cursor-pointer'
            onClick={() => tableWeek.handleSelectWeek(Number(week))}
          >
            {`${week}주`}
          </Tabs.Item>
        ))}
      </Tabs.List>
    </Tabs>
  );
}
