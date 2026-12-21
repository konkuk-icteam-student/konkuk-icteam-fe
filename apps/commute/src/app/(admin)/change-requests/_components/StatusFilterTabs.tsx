import Link from 'next/link';
import { Tabs } from '@konkuk-icteam-fe/design-system/ui';
import { createStatusFilterHref, STATUS_FILTER, type StatusFilter } from '../_utils/statusFilter';

type StatusFilterTabsProps = {
  selected: StatusFilter;
  pendingCount: number;
  doneCount: number;
};

// 승인 대기·처리 완료 탭. 누르면 주소가 바뀌고 그 쪽 요청만 보여 준다
export default function StatusFilterTabs({
  selected,
  pendingCount,
  doneCount,
}: StatusFilterTabsProps) {
  const tabs = [
    { value: STATUS_FILTER.PENDING, label: `승인 대기 ${pendingCount}` },
    { value: STATUS_FILTER.DONE, label: `처리 완료 ${doneCount}` },
  ];

  return (
    <Tabs>
      <Tabs.List activeValue={selected} tabs={tabs} aria-label='처리 상태'>
        {tabs.map(({ value, label }) => (
          <Tabs.Item
            key={value}
            as={Link}
            value={value}
            activeValue={selected}
            href={createStatusFilterHref(value)}
            scroll={false}
          >
            {label}
          </Tabs.Item>
        ))}
      </Tabs.List>
    </Tabs>
  );
}
