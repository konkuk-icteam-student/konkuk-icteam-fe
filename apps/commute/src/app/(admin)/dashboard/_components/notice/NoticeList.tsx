'use client';

import { useEffect, useRef, useState } from 'react';
import { IconTrash } from '@konkuk-icteam-fe/design-system/assets';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { ConfirmModal, IconButton, StateChip } from '@konkuk-icteam-fe/design-system/ui';
import { formatDateRange } from '@/shared/utils/formatDate';
import { type Notice } from '@/shared/apis/admin/notices';

type NoticeContentProps = {
  content: string;
};

// 한 줄로 보여 주고, 잘렸을 때만 더보기로 펼친다
const NoticeContent = ({ content }: NoticeContentProps) => {
  const contentRef = useRef<HTMLParagraphElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);

  // 너비가 바뀌면 잘리는지가 달라져서 크기를 지켜본다 (처음 지켜볼 때도 한 번 불린다)
  useEffect(() => {
    const element = contentRef.current;
    if (!element || isExpanded) return;

    const observer = new ResizeObserver(() =>
      setIsTruncated(element.scrollWidth > element.clientWidth),
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, [content, isExpanded]);

  return (
    <div className='flex items-start gap-[0.8rem]'>
      <p
        ref={contentRef}
        className={cn(
          'caption-14-rg min-w-0 flex-1 text-gray-500',
          isExpanded ? 'break-all whitespace-pre-line' : 'truncate',
        )}
      >
        {content}
      </p>
      {(isTruncated || isExpanded) && (
        <button
          type='button'
          aria-expanded={isExpanded}
          className='caption-12-md shrink-0 cursor-pointer text-gray-400 hover:text-black'
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          {isExpanded ? '접기' : '더보기'}
        </button>
      )}
    </div>
  );
};

type NoticeListProps = {
  notices: Notice[];
  onNotify: (message: string) => void;
};

// TODO: react-query 도입 후 삭제 성공 시 공지 목록 쿼리키 무효화
export default function NoticeList({ notices, onNotify }: NoticeListProps) {
  const [deletingNotice, setDeletingNotice] = useState<Notice | null>(null);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const handleDeleteConfirm = () => {
    if (!deletingNotice) return;
    //TODOS: notice API
    setDeletingNotice(null);
    onNotify('공지사항을 삭제했어요.');
  };

  if (notices.length === 0) {
    return (
      <p className='caption-14-md py-[4rem] text-center text-gray-400'>
        근로학생에게 보이는 공지가 없어요.
      </p>
    );
  }

  return (
    <>
      <ul className='flex flex-col'>
        {notices.map((notice) => {
          const { noticeId, title, content, startDate, endDate } = notice;
          const isPosted = endDate >= today && startDate <= today;

          return (
            <li
              key={noticeId}
              className='flex flex-col gap-[0.6rem] border-b border-gray-50 px-[0.4rem] py-[1.2rem] last:border-b-0'
            >
              <div className='flex items-center gap-[0.8rem]'>
                <StateChip
                  label={isPosted ? '게시 중' : '게시 예정'}
                  tone={isPosted ? 'green' : 'blue'}
                />
                <p className='font-14-bd min-w-0 flex-1 truncate text-black'>{title}</p>
                <p className='caption-12-md shrink-0 text-gray-500'>
                  {formatDateRange(startDate, endDate)}
                </p>
                <IconButton
                  aria-label={`${title} 삭제`}
                  className='group'
                  onClick={() => setDeletingNotice(notice)}
                >
                  <IconTrash
                    aria-hidden
                    className='group-hover:text-red h-[1.6rem] w-[1.6rem] text-gray-400'
                  />
                </IconButton>
              </div>
              <NoticeContent content={content} />
            </li>
          );
        })}
      </ul>

      <ConfirmModal
        open={deletingNotice !== null}
        handleOpenChange={(open) => {
          if (!open) setDeletingNotice(null);
        }}
        title='공지사항을 삭제하시겠습니까?'
        description='지운 공지는 근로학생에게서도 바로 사라집니다.'
        buttons={[
          { label: '이전', tone: 'subtle_2', color: 'gray', size: 'medium' },
          { label: '삭제하기', color: 'red', size: 'medium', onClick: handleDeleteConfirm },
        ]}
      />
    </>
  );
}
