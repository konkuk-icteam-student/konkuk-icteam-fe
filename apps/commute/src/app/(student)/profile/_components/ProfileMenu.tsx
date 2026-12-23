import Link from 'next/link';
import {
  IconArrowRight,
  IconLogout,
  IconWorkRequest,
} from '@konkuk-icteam-fe/design-system/assets';
import { ROUTES } from '@/shared/constants/routes';

type ProfileMenuProps = {
  onLogoutClick: () => void;
};

const ITEM_CLASS_NAME =
  'caption-14-md flex w-full items-center gap-[1.2rem] py-[1.6rem] text-left text-black';
const ICON_CLASS_NAME = 'h-[2rem] w-[2rem] shrink-0 text-gray-700';

const MenuArrow = () => (
  <IconArrowRight aria-hidden className='ml-auto h-[2rem] w-[2rem] shrink-0 text-gray-400' />
);

export default function ProfileMenu({ onLogoutClick }: ProfileMenuProps) {
  return (
    <ul className='flex flex-col divide-y divide-gray-50 rounded-[0.6rem] border border-gray-50 px-[2rem]'>
      <li>
        <Link href={ROUTES.PROFILE_CHANGE_REQUESTS} className={ITEM_CLASS_NAME}>
          <IconWorkRequest aria-hidden className={ICON_CLASS_NAME} />
          근무시간 신청기록
          <MenuArrow />
        </Link>
      </li>
      <li>
        <button type='button' onClick={onLogoutClick} className={ITEM_CLASS_NAME}>
          <IconLogout aria-hidden className={ICON_CLASS_NAME} />
          로그아웃
          <MenuArrow />
        </button>
      </li>
    </ul>
  );
}
