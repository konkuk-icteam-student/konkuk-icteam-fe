'use client';

import { useState } from 'react';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { ComboBox } from '@konkuk-icteam-fe/design-system/ui';
import { searchMembers, type Member } from '../../_apis/members';
import { findMemberByOptionLabel } from './lib/workerSearch';
import { createWorkerOptionLabel } from './utils/workerLabel';

type WorkerSearchProps = {
  placeholder: string;
  onSelect: (member: Member) => void;
  autoFocus?: boolean;
  className?: string;
  // 입력칸 모양을 덮어쓴다. transparent면 바깥 배경이 보이도록 입력칸과 그 상자를 투명하게 한다
  inputClassName?: string;
  isTransparent?: boolean;
};

// 이름으로 근로학생을 찾아 고르는 입력칸 (학생 검색 API). 디자인 시스템 ComboBox를 쓰고, 고르면 입력칸을 비운다
export default function WorkerSearch({
  placeholder,
  onSelect,
  autoFocus = false,
  className,
  inputClassName,
  isTransparent = false,
}: WorkerSearchProps) {
  const [keyword, setKeyword] = useState('');
  // 검색어는 1자 이상이어야 해서 비어 있으면 부르지 않는다
  const { members } = keyword.trim() ? searchMembers({ keyword }) : { members: [] };

  // ComboBox는 목록에서 고를 때도 고른 글자로 onChange를 부른다. 그 글자가 지금 목록의 항목과 같으면 고른 것으로 본다
  const handleChange = (nextKeyword: string) => {
    const selectedMember = findMemberByOptionLabel(members, nextKeyword);

    if (!selectedMember) {
      setKeyword(nextKeyword);
      return;
    }
    onSelect(selectedMember);
    setKeyword('');
  };

  return (
    <div className={className}>
      <ComboBox
        aria-label={placeholder}
        placeholder={placeholder}
        autoFocus={autoFocus}
        options={members.map(createWorkerOptionLabel)}
        value={keyword}
        onChange={handleChange}
        className={isTransparent ? 'bg-transparent' : undefined}
        inputClassName={cn(isTransparent && 'border-0 bg-transparent', inputClassName)}
        optionWrapperClassName='relative z-30'
      />
    </div>
  );
}
