import { ResultModal } from '@konkuk-icteam-fe/design-system/ui';

import { MIN_WORK_HOURS_PER_SHIFT } from '@/shared/constants/workHours';
import { formatMonthDay } from '@/shared/utils/formatDate';

type ShortShiftModalProps = {
  open: boolean;
  dates: string[];
  onClose: () => void;
};

export default function ShortShiftModal({ open, dates, onClose }: ShortShiftModalProps) {
  return (
    <ResultModal
      open={open}
      handleOpenChange={(open) => !open && onClose()}
      type='error'
      title={`1회 최소 ${MIN_WORK_HOURS_PER_SHIFT}시간을 채워 주세요`}
      description={`${dates.map(formatMonthDay).join(', ')}에 ${MIN_WORK_HOURS_PER_SHIFT}시간보다 짧은 근무가 있어요.`}
      buttons={[{ label: '확인', color: 'blue' }]}
    />
  );
}
