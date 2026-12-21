'use client';

import { IconArrowDown, IconMessage } from '@konkuk-icteam-fe/design-system/assets';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { StateChip } from '@konkuk-icteam-fe/design-system/ui';
import { useEffect, useRef, useState } from 'react';
import { getNotices, type Notice } from '@/shared/apis/student/notices';

export default function NoticeSection() {
  const [{ notices }] = useState(getNotices);
  const [isOpen, setIsOpen] = useState(false);

  if (notices.length === 0) return null;

  return (
    <section aria-label='공지사항'>
      <button
        type='button'
        aria-expanded={isOpen}
        aria-controls='notice-list'
        className='caption-14-md flex min-h-[5.6rem] w-full cursor-pointer items-center gap-[0.8rem] px-[2.4rem] py-[1.6rem] text-left'
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <IconMessage aria-hidden className='text-red h-[1.6rem] w-[1.6rem] shrink-0' />
        <span className='min-w-0 truncate'>{notices[0]?.title}</span>
        <StateChip label={`+ ${notices.length}건`} tone='red' />
        <IconArrowDown
          aria-hidden
          className={cn(
            'ml-auto h-[2rem] w-[2rem] shrink-0 text-gray-500 transition-transform',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      {isOpen && (
        <div id='notice-list' className='flex flex-col px-[2.4rem] pb-[1.6rem]'>
          {notices.map((notice) => (
            <NoticeItem key={notice.noticeId} notice={notice} />
          ))}
        </div>
      )}
    </section>
  );
}

const NoticeItem = ({ notice }: { notice: Notice }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const contentId = `notice-content-${notice.noticeId}`;
  const contentRef = useRef<HTMLParagraphElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const content = contentRef.current;

    if (!content || isExpanded) return;

    const checkOverflow = () => setIsOverflowing(content.scrollHeight > content.clientHeight);
    checkOverflow();

    const observer = new ResizeObserver(checkOverflow);
    observer.observe(content);

    return () => observer.disconnect();
  }, [notice.content, isExpanded]);

  return (
    <article className='flex flex-col gap-[0.8rem] border-b border-gray-50 py-[1.2rem] first:pt-0 last:border-b-0'>
      <h3 className='caption-14-md text-black'>{notice.title}</h3>
      <p
        ref={contentRef}
        id={contentId}
        className={cn(
          'caption-12-md whitespace-pre-line text-gray-700',
          !isExpanded && 'line-clamp-2',
        )}
      >
        {notice.content}
      </p>
      {(isOverflowing || isExpanded) && (
        <button
          type='button'
          aria-expanded={isExpanded}
          aria-controls={contentId}
          className='caption-12-md cursor-pointer self-end text-gray-500 hover:text-black'
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          {isExpanded ? '접기' : '더보기'}
        </button>
      )}
    </article>
  );
};
