'use client';

import { useState } from 'react';
import { Button, Input } from '@konkuk-icteam-fe/design-system/ui';

type TodoTitleEditorProps = {
  initialTitle: string;
  onSubmit: (title: string) => void;
  onCancel: () => void;
};

// 업무 이름 수정
export default function TodoTitleEditor({
  initialTitle,
  onSubmit,
  onCancel,
}: TodoTitleEditorProps) {
  const [title, setTitle] = useState(initialTitle);
  const trimmedTitle = title.trim();

  const handleSubmit = () => {
    if (trimmedTitle) onSubmit(trimmedTitle);
  };

  return (
    <div className='flex items-center gap-[1rem] py-[0.3rem]'>
      <Input
        aria-label='업무 이름'
        placeholder='업무 이름'
        autoFocus
        className='caption-14-md min-w-0 flex-1 border-none px-[0.8rem] py-[0.5rem]'
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === 'Enter') handleSubmit();
          if (event.key === 'Escape') onCancel();
        }}
      />
      <Button
        display='inline'
        size='small'
        tone='subtle_2'
        color='gray'
        className='w-[5.2rem]'
        onClick={onCancel}
      >
        취소
      </Button>
    </div>
  );
}
