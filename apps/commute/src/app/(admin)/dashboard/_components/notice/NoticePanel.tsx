'use client';

import { useId, useState } from 'react';
import { IconAdd } from '@konkuk-icteam-fe/design-system/assets';
import { IconButton, Modal } from '@konkuk-icteam-fe/design-system/ui';
import NoticeForm from './NoticeForm';
import NoticeList from './NoticeList';
import { getNotices } from '@/shared/apis/admin/notices';

type NoticePanelProps = {
  onNotify: (message: string) => void;
};

export default function NoticePanel({ onNotify }: NoticePanelProps) {
  //TODOS: GET notice API
  const { notices } = getNotices();
  const [isWriting, setIsWriting] = useState(false);
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className='flex w-[76rem] flex-col gap-[1.2rem]'>
      <div className='flex items-center justify-between'>
        <h2 id={headingId} className='title-24-md text-black'>
          공지사항 <span className='font-16-md text-gray-400'>{notices.length}</span>
        </h2>
        <IconButton
          aria-haspopup='dialog'
          onClick={() => setIsWriting(true)}
          aria-label='공지사항 추가'
        >
          <IconAdd aria-hidden />
        </IconButton>
      </div>
      <Modal
        open={isWriting}
        handleOpenChange={setIsWriting}
        showCloseButton={false}
        className='flex min-w-[50rem] flex-col gap-[2rem] rounded-[1.6rem] border-0 p-[2.4rem]'
      >
        <Modal.Title className='font-18-bd text-center text-black'>공지 쓰기</Modal.Title>
        <NoticeForm onNotify={onNotify} onClose={() => setIsWriting(false)} />
      </Modal>
      <NoticeList notices={notices} onNotify={onNotify} />
    </section>
  );
}
