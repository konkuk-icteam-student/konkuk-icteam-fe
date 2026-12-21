'use client';

import { useState } from 'react';
import { IconFilter } from '@konkuk-icteam-fe/design-system/assets';
import { ConfirmModal, Toggle } from '@konkuk-icteam-fe/design-system/ui';
import { useToast } from '@/shared/hooks/useToast';
import { WorkerSearch } from '@/shared/ui';
import { searchWorkers } from '@/shared/apis/admin/members';
import {
  PendingRequestPreview,
  ScheduleEditList,
  WeekNavigator,
  WeekScheduleGrid,
  WorkerTimePanel,
} from './_components';
import usePendingRequestPreview from './_hooks/usePendingRequestPreview';
import useScheduleEditor from './_hooks/useScheduleEditor';
import useScheduleWeek from './_hooks/useScheduleWeek';

export default function PageClient() {
  // 시간표에서 찾은 학생
  const [focusedUserId, setFocusedUserId] = useState<number | null>(null);
  const week = useScheduleWeek();
  const { showToast, toast } = useToast();
  const editor = useScheduleEditor(showToast);
  const { pendingCount, previewRequests } = usePendingRequestPreview();
  // 보내지 않은 수정까지 얹은, 화면에 보이는 근무 칸
  const days = editor.applyEdits(week.days);

  return (
    <div className='mx-auto grid w-full max-w-[160rem] grid-cols-[minmax(0,1fr)_38rem] items-start gap-[2.4rem] p-[3.4rem]'>
      <section className='bg-black-1 flex flex-col gap-[2rem] rounded-[1.2rem] border border-gray-50 p-[2.4rem]'>
        <div className='flex items-center justify-between gap-[1.6rem]'>
          <WeekNavigator
            weekStartKey={week.weekStartKey}
            canMoveNext={week.canMoveNext}
            onWeekMove={week.moveWeek}
          />
          <Toggle
            checked={editor.isEditMode}
            label='편집하기'
            onCheckedChange={editor.toggleEditMode}
          />
        </div>

        {week.applicationNotice && (
          <p className='caption-14-md bg-blue/10 rounded-[0.8rem] px-[1.6rem] py-[1.2rem] text-black'>
            {week.applicationNotice}
          </p>
        )}

        <WeekScheduleGrid
          days={days}
          maxConcurrentWorkers={week.maxConcurrentWorkers}
          focusedUserId={focusedUserId}
          isEditMode={editor.isEditMode}
          onWorkerAdd={editor.addWorker}
          onWorkerRemove={editor.removeWorker}
        />
      </section>

      <div className='sticky top-[2.4rem] flex flex-col gap-[1.6rem]'>
        <aside className='bg-black-1 flex items-center gap-[1.2rem] rounded-[1.6rem] border border-gray-50 p-[2.4rem] shadow-[0_4px_20px_0_rgba(0,0,0,0.04)]'>
          <IconFilter />
          <WorkerSearch
            placeholder='이름을 입력하여 시간 확인'
            search={searchWorkers}
            onSelect={({ memberId }) => setFocusedUserId(memberId)}
            className='flex-1'
          />
        </aside>
        {focusedUserId !== null && (
          <WorkerTimePanel
            userId={focusedUserId}
            days={days}
            onClose={() => setFocusedUserId(null)}
          />
        )}
        {editor.isEditMode && (
          <ScheduleEditList
            edits={editor.edits}
            onUndo={editor.undoEdit}
            onClear={editor.clearEdits}
            onSubmit={editor.submitEdits}
          />
        )}
        <PendingRequestPreview pendingCount={pendingCount} requests={previewRequests} />
      </div>

      <ConfirmModal
        open={editor.isLeaveConfirmOpen}
        handleOpenChange={(open) => !open && editor.cancelLeave()}
        title={`보내지 않은 수정 ${editor.edits.length}건이 있어요`}
        description='나가면 모아 둔 수정이 모두 사라져요.'
        buttons={[
          { label: '계속 편집', tone: 'subtle_2', color: 'gray', size: 'medium' },
          { label: '버리고 나가기', color: 'red', size: 'medium', onClick: editor.confirmLeave },
        ]}
      />
      {toast}
    </div>
  );
}
