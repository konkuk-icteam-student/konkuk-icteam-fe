'use client';

import { useState } from 'react';
import {
  BottomCTAButton,
  Button,
  ConfirmModal,
  Dropdown,
  Input,
} from '@konkuk-icteam-fe/design-system/ui';
import type { Worker } from '@/shared/apis/admin/workers';
import { EDITABLE_COLUMNS, GRADE_OPTIONS, NO_GRADE_LABEL } from '../../_constants/student';

type StudentEditFormProps = {
  profile: Worker;
  onCancel: () => void;
  onSubmit: (profile: Worker) => void;
};

export default function StudentEditForm({ profile, onCancel, onSubmit }: StudentEditFormProps) {
  const [draft, setDraft] = useState(profile);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const nextProfile: Worker = {
    ...draft,
    name: draft.name.trim(),
    studentId: draft.studentId?.trim() || null,
    department: draft.department?.trim() || null,
    phoneNumber: draft.phoneNumber?.trim() || null,
  };
  const hasChanges = EDITABLE_COLUMNS.some(({ key }) => nextProfile[key] !== profile[key]);

  const handleGradeChange = (option: string) => {
    setDraft({ ...draft, grade: option === NO_GRADE_LABEL ? null : parseInt(option, 10) });
  };

  return (
    <div className='flex flex-1 flex-col gap-[1rem] pb-[4rem]'>
      <div className='grid grid-cols-2 gap-x-[1.2rem] gap-y-[1rem]'>
        {EDITABLE_COLUMNS.map(({ key, label, type, placeholder }) => (
          <div key={key} className='flex flex-col gap-[0.8rem]'>
            <label htmlFor={key} className='caption-12-md text-gray-500'>
              {label}
            </label>
            {key === 'grade' ? (
              <Dropdown
                options={GRADE_OPTIONS}
                value={draft.grade === null ? NO_GRADE_LABEL : `${draft.grade}학년`}
                onChange={handleGradeChange}
              />
            ) : (
              <Input
                id={key}
                type={type}
                placeholder={placeholder}
                value={draft[key] ?? ''}
                onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
              />
            )}
          </div>
        ))}
      </div>

      <BottomCTAButton>
        <BottomCTAButton.Double
          leftButton={
            <Button size='medium' tone='subtle_2' color='gray' onClick={onCancel}>
              취소
            </Button>
          }
          rightButton={
            <Button
              size='medium'
              color='blue'
              disabled={!hasChanges || nextProfile.name.length === 0}
              onClick={() => setIsConfirmOpen(true)}
            >
              저장
            </Button>
          }
        />
      </BottomCTAButton>

      <ConfirmModal
        open={isConfirmOpen}
        handleOpenChange={setIsConfirmOpen}
        title='정보를 수정하시겠습니까?'
        description='수정된 정보는 시스템 전체에 적용됩니다.'
        buttons={[
          { label: '이전', tone: 'subtle_2', color: 'gray', size: 'medium' },
          {
            label: '수정하기',
            color: 'blue',
            size: 'medium',
            onClick: () => onSubmit(nextProfile),
          },
        ]}
      />
    </div>
  );
}
