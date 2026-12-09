import { formatWeekRange } from '@/app/(admin)/_utils/weekKey';
import { ArrowButton } from '@/shared/ui';

type WeekHeaderProps = {
  weekStartKey: string;
  canMoveNext: boolean;
  handleWeekMove: (delta: number) => void;
};

export default function Header({ weekStartKey, canMoveNext, handleWeekMove }: WeekHeaderProps) {
  return (
    <div className='flex items-center gap-[2rem]'>
      <ArrowButton
        direction='left'
        size='medium'
        aria-label='이전 주'
        onClick={() => handleWeekMove(-1)}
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
        onClick={() => handleWeekMove(1)}
      />
    </div>
  );
}
