import { useState } from 'react';
import { BottomCTAButton, Button } from '@konkuk-icteam-fe/design-system/ui';
import ShortShiftModal from './ShortShiftModal';

type TimeTableSubmitButtonsProps = {
  // 바꾼 칸이 없으면 두 버튼 모두 막는다
  hasChangedSlots: boolean;
  // 1회 최소 근무 시간을 못 채운 날짜. 있으면 제출하지 않고 안내 모달을 띄운다
  shortShiftDates: string[];
  submitLabel: string;
  onReset: () => void;
  onSubmit: () => void;
};

// 수정 요청·신청 화면 아래의 초기화·제출 버튼
export default function TimeTableSubmitButtons({
  hasChangedSlots,
  shortShiftDates,
  submitLabel,
  onReset,
  onSubmit,
}: TimeTableSubmitButtonsProps) {
  // 안내 모달에 보여 줄 날짜. 비어 있으면 닫혀 있다
  const [shortShiftModalDates, setShortShiftModalDates] = useState<string[]>([]);

  const handleSubmit = () => {
    if (shortShiftDates.length > 0) {
      setShortShiftModalDates(shortShiftDates);
      return;
    }

    onSubmit();
  };

  return (
    <>
      <BottomCTAButton>
        <BottomCTAButton.Double
          leftButton={
            <Button tone='subtle_2' color='black' disabled={!hasChangedSlots} onClick={onReset}>
              초기화
            </Button>
          }
          rightButton={
            <Button color='blue' disabled={!hasChangedSlots} onClick={handleSubmit}>
              {submitLabel}
            </Button>
          }
        />
      </BottomCTAButton>
      <ShortShiftModal dates={shortShiftModalDates} onClose={() => setShortShiftModalDates([])} />
    </>
  );
}
