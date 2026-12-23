'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  IconHome,
  IconPencil,
  IconProfile,
  IconTask,
  IconWorktime,
} from '@konkuk-icteam-fe/design-system/assets';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { ROUTES } from '@/shared/constants/routes';

const NAV_ITEMS = [
  { href: ROUTES.HOME, label: '홈', Icon: IconHome },
  { href: ROUTES.TIMETABLE, label: '시간표', Icon: IconWorktime },
  { href: ROUTES.TODOS, label: '오늘의 업무', Icon: IconTask },
  { href: ROUTES.PROFILE, label: '마이페이지', Icon: IconProfile },
] as const;

const PAGE_ACTIONS: Partial<Record<string, { href: string; label: string }>> = {
  [ROUTES.TIMETABLE]: { href: ROUTES.TIMETABLE_EDIT, label: '시간표 수정 요청' },
};

const TAB_SIZE_REM = 4.8;
const TAB_GAP_REM = 0.4;
const SPRING_EASE = 'ease-[cubic-bezier(0.34,1.56,0.64,1)]';

const checkTabPath = (pathname: string) => NAV_ITEMS.some(({ href }) => href === pathname);

export default function BottomNav() {
  const pathname = usePathname();

  if (!checkTabPath(pathname)) return null;

  const activeIndex = NAV_ITEMS.findIndex(({ href }) => href === pathname);
  const action = PAGE_ACTIONS[pathname];

  return (
    <div className='pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-[45rem] justify-center pb-[calc(1.6rem+env(safe-area-inset-bottom))]'>
      <nav className='bg-black-1 pointer-events-auto relative rounded-full border border-gray-400/20 p-[0.6rem] shadow-[0_0.4rem_1.6rem_rgb(0_0_0_/_0.08)]'>
        <span
          aria-hidden
          className={cn(
            'absolute top-[0.6rem] left-[0.6rem] rounded-full bg-gray-50 transition-transform duration-500 motion-reduce:transition-none',
            SPRING_EASE,
          )}
          style={{
            width: `${TAB_SIZE_REM}rem`,
            height: `${TAB_SIZE_REM}rem`,
            transform: `translateX(${activeIndex * (TAB_SIZE_REM + TAB_GAP_REM)}rem)`,
          }}
        />
        <ul className='relative flex items-center' style={{ gap: `${TAB_GAP_REM}rem` }}>
          {NAV_ITEMS.map(({ href, label, Icon }, index) => {
            const isActive = index === activeIndex;

            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-label={label}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'focus-visible:outline-blue flex items-center justify-center rounded-full transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2',
                    isActive ? 'text-black' : 'text-gray-400 hover:text-black',
                  )}
                  style={{ width: `${TAB_SIZE_REM}rem`, height: `${TAB_SIZE_REM}rem` }}
                >
                  <Icon aria-hidden className='h-[2.2rem] w-[2.2rem]' />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div
        className={cn(
          'pointer-events-auto flex shrink-0 justify-end transition-[width] duration-500 motion-reduce:transition-none',
          SPRING_EASE,
          action ? 'w-[6.8rem]' : 'w-0',
        )}
      >
        {action && (
          <Link
            href={action.href}
            aria-label={action.label}
            className='animate-pop-in text-black-1 flex h-[6rem] w-[6rem] shrink-0 items-center justify-center rounded-full bg-gray-900 shadow-[0_0.4rem_1.6rem_rgb(0_0_0_/_0.16)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black motion-reduce:animate-none'
          >
            <IconPencil aria-hidden className='h-[2.2rem] w-[2.2rem]' />
          </Link>
        )}
      </div>
    </div>
  );
}
