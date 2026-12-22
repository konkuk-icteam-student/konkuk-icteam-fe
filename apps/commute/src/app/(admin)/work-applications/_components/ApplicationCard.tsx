import { cn } from '@konkuk-icteam-fe/design-system/cn';

type ApplicationCardProps = {
  // 아래 버튼 줄
  footer: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

// 왼쪽 칸 카드. 기준 보기(@settings)와 입력 폼(@open)이 같은 틀과 버튼 줄을 쓴다
export default function ApplicationCard({ footer, className, children }: ApplicationCardProps) {
  return (
    <div
      className={cn(
        'bg-black-1 mx-[2.1rem] mb-[2rem] flex flex-col justify-between gap-[2.4rem] rounded-[1.2rem] border border-gray-50 p-[3rem]',
        className,
      )}
    >
      {children}
      <div className='flex items-center justify-end gap-[1.6rem] border-t border-gray-50 pt-[2.4rem]'>
        {footer}
      </div>
    </div>
  );
}
