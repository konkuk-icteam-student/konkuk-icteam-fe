import { useState } from 'react';
import { BottomCTAButton, Button } from '@konkuk-icteam-fe/design-system/ui';
import ShortShiftModal from './ShortShiftModal';

type TimeTableSubmitButtonsProps = {
  hasChangedSlots: boolean;
  shortShiftDates: string[];
  submitLabel: string;
  onReset: () => void;
  onSubmit: () => void;
};

export default function TimeTableSubmitButtons({
  hasChangedSlots,
  shortShiftDates,
  submitLabel,
  onReset,
  onSubmit,
}: TimeTableSubmitButtonsProps) {
  const [isShortShiftModalOpen, setIsShortShiftModalOpen] = useState(false);

  const handleSubmit = () =>
    shortShiftDates.length > 0 ? setIsShortShiftModalOpen(true) : onSubmit();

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
      <ShortShiftModal
        open={isShortShiftModalOpen}
        dates={shortShiftDates}
        onClose={() => setIsShortShiftModalOpen(false)}
      />
    </>
  );
}
