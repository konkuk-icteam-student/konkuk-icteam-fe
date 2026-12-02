import { useId, useState } from 'react';
import { IconArrowUp } from '@konkuk-icteam-fe/design-system/assets';
import { cn } from '@konkuk-icteam-fe/design-system/cn';

type SectionLayoutProps = {
  title: string;
  children: React.ReactNode;
};

export default function SectionLayout({ title, children }: SectionLayoutProps) {
  const contentId = useId();

  const [isOpen, setIsOpen] = useState(true);

  return (
    <section className='rounded-[1rem] border border-gray-400/20 px-[2rem] py-[1.6rem]'>
      <button
        type='button'
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen((prev) => !prev)}
        className='flex w-full cursor-pointer items-center gap-[0.8rem] py-[0.4rem] text-left'
      >
        <h2 className='font-16-md text-black'>{title}</h2>

        <IconArrowUp
          aria-hidden
          className={cn(
            'ml-auto h-[1.6rem] w-[1.6rem] text-gray-500 transition-transform duration-200',
            !isOpen && 'rotate-180',
          )}
        />
      </button>
      <div id={contentId} hidden={!isOpen} className='mt-[0.8rem]'>
        {children}
      </div>
    </section>
  );
}
