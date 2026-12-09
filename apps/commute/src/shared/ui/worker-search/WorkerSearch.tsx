'use client';

import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { ComboBox } from '@konkuk-icteam-fe/design-system/ui';
import { useWorkerSearch } from '@/shared/hooks/useWorkerSearch';
import type { SearchableWorker } from '@/shared/utils/workerLabel';

type WorkerSearchProps<T extends SearchableWorker> = {
  placeholder: string;
  // 검색어로 근로학생을 찾는 함수
  search: (keyword: string) => T[];
  onSelect: (worker: T) => void;
  // 목록에서 뺄 사람 (예: 이미 그 칸에 있는 사람)
  excludedUserIds?: number[];
  autoFocus?: boolean;
  className?: string;
  inputClassName?: string;
  isTransparent?: boolean;
};

// 이름으로 근로학생을 찾아 고르는 입력칸. 디자인 시스템 ComboBox를 쓰고, 고르면 입력칸을 비운다
export default function WorkerSearch<T extends SearchableWorker>({
  placeholder,
  search,
  onSelect,
  excludedUserIds,
  autoFocus = false,
  className,
  inputClassName,
  isTransparent = false,
}: WorkerSearchProps<T>) {
  const { keyword, options, handleChange } = useWorkerSearch({ search, onSelect, excludedUserIds });

  return (
    <div className={className}>
      <ComboBox
        aria-label={placeholder}
        placeholder={placeholder}
        autoFocus={autoFocus}
        options={options}
        value={keyword}
        onChange={handleChange}
        className={isTransparent ? 'bg-transparent' : undefined}
        inputClassName={cn(isTransparent && 'border-0 bg-transparent', inputClassName)}
        optionWrapperClassName='relative z-30'
      />
    </div>
  );
}
