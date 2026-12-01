import { ResultModal } from '@konkuk-icteam-fe/design-system/ui';

import { MIN_WORK_HOURS_PER_SHIFT } from '@/shared/constants/workHours';
import { formatMonthDay } from '@/shared/utils/formatDate';

type ShortShiftModalProps = {
  // 최소 근무 시간보다 짧은 근무가 있는 날짜 ('YYYY-MM-DD'). 비어 있으면 닫혀 있다
  dates: string[];
  onClose: () => void;
};

// 1회 최소 근무 시간을 못 채운 날이 있어서 신청·수정 요청을 막았다고 알린다
export default function ShortShiftModal({ dates, onClose }: ShortShiftModalProps) {
  return (
    <ResultModal
      open={dates.length > 0}
      handleOpenChange={(open) => !open && onClose()}
      type='error'
      title={`1회 최소 ${MIN_WORK_HOURS_PER_SHIFT}시간을 채워 주세요`}
      description={`${dates.map(formatMonthDay).join(', ')}에 ${MIN_WORK_HOURS_PER_SHIFT}시간보다 짧은 근무가 있어요.`}
      buttons={[{ label: '확인', color: 'blue' }]}
    />
  );
}
