'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { ROUTES } from '@/shared/constants/routes';
import { ADMIN_NAVIGATION_ITEMS } from '../_routes/routes';

// 관리자 메뉴.
export default function AdminNav() {
  const pathname = usePathname();

  const activeIndex = ADMIN_NAVIGATION_ITEMS.findIndex(({ href }) =>
    href === ROUTES.ADMIN_HOME
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`),
  );

  return (
    <div className='pointer-events-none fixed inset-y-0 left-[2.4rem] z-40 flex items-center'>
      <nav
        aria-label='관리자 메뉴'
        className='bg-black-1 animate-nav-rise pointer-events-auto relative rounded-full border border-gray-400/20 p-[0.6rem] shadow-[0_0.4rem_1.6rem_rgb(0_0_0_/_0.08)] motion-reduce:animate-none'
      >
        {activeIndex >= 0 && (
          <span
            aria-hidden
            className='absolute top-[0.6rem] left-[0.6rem] h-[4.8rem] w-[4.8rem] rounded-full bg-gray-50 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none'

            style={{ transform: `translateY(${activeIndex * 5.2}rem)` }}
          />
        )}
        <ul className='relative flex flex-col gap-[0.4rem]'>
          {ADMIN_NAVIGATION_ITEMS.map(({ label, href, icon, activeIcon }, index) => {
            const isActive = index === activeIndex;
            const NavigationIcon = isActive ? activeIcon : icon;

            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-label={label}
                  title={label}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'focus-visible:outline-blue flex h-[4.8rem] w-[4.8rem] items-center justify-center rounded-full transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2',
                    isActive ? 'text-black' : 'text-gray-400 hover:text-black',
                  )}
                >
                  <NavigationIcon aria-hidden className='h-[2.2rem] w-[2.2rem] shrink-0' />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
