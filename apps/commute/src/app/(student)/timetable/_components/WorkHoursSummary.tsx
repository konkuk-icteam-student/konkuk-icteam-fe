import { cn } from '@konkuk-icteam-fe/design-system/cn';

type SummaryItemProps = {
  title: string;
  hours: number;
  maxHours: number;
};

type WorkHoursSummaryProps = {
  items: SummaryItemProps[];
  className?: string;
};

export default function WorkHoursSummary({ items, className }: WorkHoursSummaryProps) {
  return (
    <dl className={cn('flex flex-col gap-[1.2rem]', className)}>
      {items.map(({ title, hours, maxHours }) => (
        <SummaryItem key={title} title={title} hours={hours} maxHours={maxHours} />
      ))}
    </dl>
  );
}

const SummaryItem = ({ title, hours, maxHours }: SummaryItemProps) => {
  const progressPercent = maxHours > 0 ? Math.min((hours / maxHours) * 100, 100) : 0;

  return (
    <section className='flex flex-col gap-[0.3rem] rounded-[1.2rem] border border-gray-50 px-[1.6rem] py-[1rem]'>
      <div className='flex items-center justify-between'>
        <h3 className='caption-12-md text-gray-500'>{title}</h3>
        <p className='flex items-baseline gap-[0.4rem]'>
          <strong className='title-20-bd text-black'>{hours}</strong>
          <span className='caption-14-md text-gray-500'>{`/ ${maxHours}h`}</span>
        </p>
      </div>
      <div
        role='progressbar'
        aria-label={title}
        aria-valuenow={hours}
        aria-valuemin={0}
        aria-valuemax={maxHours}
        className='h-[0.4rem] w-full overflow-hidden rounded-full bg-gray-50'
      >
        <div className='bg-blue h-full rounded-full' style={{ width: `${progressPercent}%` }} />
      </div>
    </section>
  );
};
