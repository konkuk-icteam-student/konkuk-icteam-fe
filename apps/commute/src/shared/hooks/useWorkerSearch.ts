import { useState } from 'react';
import {
  createWorkerOptionLabel,
  findWorkerByOptionLabel,
  type SearchableWorker,
} from '@/shared/utils/workerLabel';

type UseWorkerSearchParams<T extends SearchableWorker> = {
  // 검색어로 근로학생을 찾는 함수 (화면마다 쓰는 API가 다를 수 있다)
  search: (keyword: string) => T[];
  onSelect: (worker: T) => void;
  // 목록에서 뺄 사람 (예: 이미 그 칸에 있는 사람)
  excludedUserIds?: number[];
};

/**
 * 이름으로 근로학생을 찾아 ComboBox에 넘길 값을 만듭니다. 목록에서 고르면 onSelect를 부르고 검색어를 비웁니다.
 * @param params.search 검색어로 근로학생을 찾는 함수
 * @param params.onSelect 고른 근로학생을 받는 함수
 * @param params.excludedUserIds 목록에서 뺄 사람 id (기본값: 없음)
 * @returns keyword: 검색어, options: 목록 글자, handleChange: ComboBox onChange
 * @example const { keyword, options, handleChange } = useWorkerSearch({ search, onSelect });
 */
export const useWorkerSearch = <T extends SearchableWorker>({
  search,
  onSelect,
  excludedUserIds = [],
}: UseWorkerSearchParams<T>) => {
  const [keyword, setKeyword] = useState('');
  // 검색어는 1자 이상이어야 해서 비어 있으면 부르지 않는다
  const workers = (keyword.trim() ? search(keyword) : []).filter(
    ({ memberId }) => !excludedUserIds.includes(memberId),
  );

  // ComboBox는 목록에서 고를 때도 고른 글자로 onChange를 부른다. 그 글자가 지금 목록의 항목과 같으면 고른 것으로 본다
  const handleChange = (nextKeyword: string) => {
    const selectedWorker = findWorkerByOptionLabel(workers, nextKeyword);

    if (!selectedWorker) {
      setKeyword(nextKeyword);
      return;
    }
    onSelect(selectedWorker);
    setKeyword('');
  };

  return { keyword, options: workers.map(createWorkerOptionLabel), handleChange };
};
