import { StateChip } from '@konkuk-icteam-fe/design-system/ui';
import type { TodoWorker } from '@/shared/apis/student/todos';
import SectionLayout from '../SectionLayout';

type WorkTimeSectionProps = {
  workers: TodoWorker[];
  myUserId: number;
};

export default function WorkTimeSection({ workers, myUserId }: WorkTimeSectionProps) {
  return (
    <SectionLayout title='근로 시간'>
      <ul>
        {workers.map(({ time, count, members }) => (
          <li
            key={time}
            className='flex items-center gap-[1.2rem] border-b border-gray-400/20 py-[1rem] last:border-b-0'
          >
            <span className='font-16-md w-[5.6rem] shrink-0 text-black'>{time}</span>
            <span className='flex min-w-0 flex-1 flex-wrap gap-[0.4rem]'>
              {members.length > 0 ? (
                members.map(({ memberId, name }) => (
                  <StateChip
                    key={memberId}
                    label={name}
                    tone={memberId === myUserId ? 'blue' : 'gray'}
                  />
                ))
              ) : (
                <span className='caption-12-md text-gray-400'>-</span>
              )}
            </span>
            <span className='caption-12-md shrink-0 text-gray-400'>{`${count}명`}</span>
          </li>
        ))}
      </ul>
    </SectionLayout>
  );
}
