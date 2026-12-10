import { ArrowButton } from '@/shared/ui';
import { formatWeekRange } from '../../../_utils/weekKey';

type WeekNavigatorProps = {
  weekStartKey: string;
  canMoveNext: boolean;
  onWeekMove: (delta: number) => void;
};

// 보고 있는 주 기간과 이전·다음 주 버튼
export default function WeekNavigator({
  weekStartKey,
  canMoveNext,
  onWeekMove,
}: WeekNavigatorProps) {
  return (
    <div className='flex items-center gap-[2rem]'>
      <ArrowButton
        direction='left'
        size='medium'
        aria-label='이전 주'
        onClick={() => onWeekMove(-1)}
      />
      <h2 className='title-20-sb min-w-[26rem] text-center text-black'>
        {formatWeekRange(weekStartKey)}
      </h2>
      <ArrowButton
        direction='right'
        size='medium'
        aria-label='다음 주'
        disabled={!canMoveNext}
        className='disabled:cursor-not-allowed disabled:opacity-40'
        onClick={() => onWeekMove(1)}
      />
    </div>
  );
}
