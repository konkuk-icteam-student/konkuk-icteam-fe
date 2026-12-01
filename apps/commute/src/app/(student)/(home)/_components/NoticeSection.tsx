'use client';

import { IconArrowDown } from '@konkuk-icteam-fe/design-system/assets';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { StateChip } from '@konkuk-icteam-fe/design-system/ui';
import { useEffect, useRef, useState } from 'react';
import { getNotices, type Notice } from '@/app/(student)/_apis/notices';

const VISIBLE_NOTICE_COUNT = 3;

export default function NoticeSection() {
  const [{ notices }] = useState(getNotices);
  const [isOpen, setIsOpen] = useState(false);
  const [isAllShown, setIsAllShown] = useState(false);
  // 더보기로 내용을 펼친 공지. 처음에는 모두 접어 둔다
  const [expandedNoticeId, setExpandedNoticeId] = useState<number | null>(null);

  if (notices.length === 0) return null;

  const visibleNotices = isAllShown ? notices : notices.slice(0, VISIBLE_NOTICE_COUNT);
  const hiddenCount = notices.length - visibleNotices.length;

  const handleToggleNotice = (noticeId: number) => {
    setExpandedNoticeId((prev) => (prev === noticeId ? null : noticeId));
  };

  return (
    <section
      aria-label='공지사항'
      className='rounded-[0.6rem] border border-gray-50 px-[1.6rem] py-[1.6rem]'
    >
      <button
        type='button'
        aria-expanded={isOpen}
        aria-controls='notice-list'
        className='flex w-full cursor-pointer items-center justify-between'
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className='flex items-center gap-[0.6rem]'>
          <h2 className='font-14-bd text-black'>공지사항</h2>
          <span aria-hidden className='bg-red h-[0.4rem] w-[0.4rem] rounded-full' />
          <StateChip label={`${notices.length}건`} tone='blue' />
        </span>
        <IconArrowDown
          aria-hidden
          className={cn(
            'h-[2rem] w-[2rem] text-gray-500 transition-transform',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      {isOpen ? (
        <div id='notice-list' className='mt-[1.6rem] flex flex-col'>
          {visibleNotices.map((notice) => (
            <NoticeItem
              key={notice.noticeId}
              notice={notice}
              isExpanded={notice.noticeId === expandedNoticeId}
              onToggle={() => handleToggleNotice(notice.noticeId)}
            />
          ))}
          {hiddenCount > 0 && (
            <button
              type='button'
              className='caption-12-md flex cursor-pointer items-center justify-center gap-[0.2rem] border-t border-gray-50 pt-[1.2rem] text-gray-500'
              onClick={() => setIsAllShown(true)}
            >
              {`공지 ${hiddenCount}건 더보기`}
              <IconArrowDown aria-hidden className='h-[1.4rem] w-[1.4rem]' />
            </button>
          )}
        </div>
      ) : (
        <p className='caption-12-md mt-[0.8rem] truncate text-black'>📢 {notices[0]?.title}</p>
      )}
    </section>
  );
}

type NoticeItemProps = {
  notice: Notice;
  isExpanded: boolean;
  onToggle: () => void;
};

const NoticeItem = ({ notice, isExpanded, onToggle }: NoticeItemProps) => {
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
      <h3 className='font-14-bd text-black'>📢 {notice.title}</h3>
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
          onClick={onToggle}
        >
          {isExpanded ? '접기' : '더보기'}
        </button>
      )}
    </article>
  );
};
