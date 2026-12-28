'use client';

import { useEffect, useState } from 'react';
import { IconClose } from '@konkuk-icteam-fe/design-system/assets';
import { Button, IconButton, Tabs } from '@konkuk-icteam-fe/design-system/ui';
import type { Worker, WorkerDetail } from '@/shared/apis/admin/workers';
import BasicInfoTab from './BasicInfoTab';
import StudentEditForm from './StudentEditForm';
import WorkLedgerTab from './WorkLedgerTab';

type DetailTab = 'BASIC' | 'LEDGER';

const DETAIL_TABS: Record<DetailTab, string> = { BASIC: '기본 정보', LEDGER: '근로대장' };

type StudentDetailDrawerProps = {
  // 열린 학생의 상세 정보 (오늘 기준). 없으면 닫혀 있다
  student: WorkerDetail | null;
  onClose: () => void;
  onUpdate: (profile: Worker) => void;
};

export default function StudentDetailDrawer({
  student,
  onClose,
  onUpdate,
}: StudentDetailDrawerProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>('BASIC');

  useEffect(() => {
    if (!student) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) onClose();
    };

    document.addEventListener('keydown', handleEscape);

    return () => document.removeEventListener('keydown', handleEscape);
  }, [student, onClose]);

  if (!student) return null;

  const handleSubmit = (profile: Worker) => {
    onUpdate(profile);
    setIsEditing(false);
  };

  return (
    <div className='fixed inset-0 z-50 flex justify-end'>
      <button
        type='button'
        aria-label='상세보기 닫기'
        className='absolute inset-0 cursor-default bg-gray-900/30'
        onClick={onClose}
      />
      <section
        role='dialog'
        aria-modal='true'
        aria-label='근로장학생 상세보기'
        className='bg-black-1 relative flex h-full w-[50rem] flex-col gap-[2.4rem] px-[3.2rem] pt-[4rem]'
      >
        <div className='flex items-center justify-between'>
          <h2 className='title-20-bd'>근로장학생 상세보기</h2>
          <IconButton aria-label='닫기' onClick={onClose}>
            <IconClose aria-hidden className='h-[2.4rem] w-[2.4rem] text-gray-700' />
          </IconButton>
        </div>

        <div className='flex flex-col gap-[0.5rem]'>
          <p className='font-16-bd'>{student.name}</p>
          {!isEditing && (
            <div className='font-14-bd flex items-center justify-between'>
              <p>
                {student.studentId ?? '-'} · {student.department ?? '-'} ·{' '}
                {student.grade ? `${student.grade}학년` : '-'}
              </p>

              <Button
                display='inline'
                size='small'
                tone='subtle_2'
                color='black'
                onClick={() => setIsEditing(true)}
              >
                정보 수정
              </Button>
            </div>
          )}
        </div>

        {isEditing ? (
          <StudentEditForm
            profile={student}
            onCancel={() => setIsEditing(false)}
            onSubmit={handleSubmit}
          />
        ) : (
          <>
            <Tabs.List activeValue={activeTab} aria-label='상세보기'>
              {(Object.keys(DETAIL_TABS) as DetailTab[]).map((tab) => (
                <Tabs.Item
                  key={tab}
                  value={tab}
                  activeValue={activeTab}
                  onClick={() => setActiveTab(tab)}
                >
                  {DETAIL_TABS[tab]}
                </Tabs.Item>
              ))}
            </Tabs.List>

            <section
              key={activeTab}
              role='tabpanel'
              className='-mr-[3.2rem] flex min-h-0 flex-1 [scrollbar-gutter:stable] flex-col gap-[2.4rem] overflow-y-auto pr-[3.2rem] pb-[4rem]'
            >
              {activeTab === 'BASIC' ? (
                <BasicInfoTab student={student} />
              ) : (
                <WorkLedgerTab student={student} />
              )}
            </section>
          </>
        )}
      </section>
    </div>
  );
}
