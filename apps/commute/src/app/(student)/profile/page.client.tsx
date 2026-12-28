'use client';

import { useState } from 'react';
import { getMyPage } from '@/shared/apis/student/mypage';
import { getWorkHoursSummary } from '@/shared/apis/student/workSchedules';
import { LogoutModal } from '@/shared/ui';
import { addDays, DAYS_PER_WEEK, getMondayOfWeek } from '@/shared/utils/week';
import { ProfileCard, ProfileMenu, WithdrawModal, WorkHoursCard } from './_components';

// 한 번에 하나만 열리므로 열린 창 이름 하나로 들고 있는다
type OpenedModal = 'LOGOUT' | 'WITHDRAW' | null;

const getThisWeekSummary = () => {
  const monday = getMondayOfWeek(new Date());

  return getWorkHoursSummary({ startDate: monday, endDate: addDays(monday, DAYS_PER_WEEK - 1) });
};

export default function PageClient() {
  const [myPage] = useState(getMyPage);
  const [{ week, month }] = useState(getThisWeekSummary);
  const [openedModal, setOpenedModal] = useState<OpenedModal>(null);

  const handleModalClose = () => setOpenedModal(null);

  return (
    <div className='flex flex-col gap-[2rem]'>
      <h1 className='title-20-bd text-black'>마이페이지</h1>
      <ProfileCard myPage={myPage} />
      <section aria-label='근무 시간' className='grid grid-cols-2 gap-[1.2rem]'>
        <WorkHoursCard title='이번주 근무 시간' summary={week} />
        <WorkHoursCard title='이번달 근무 시간' summary={month} />
      </section>
      <ProfileMenu onLogoutClick={() => setOpenedModal('LOGOUT')} />
      <button
        type='button'
        onClick={() => setOpenedModal('WITHDRAW')}
        className='caption-12-md text-red self-center underline'
      >
        회원 탈퇴
      </button>
      <LogoutModal open={openedModal === 'LOGOUT'} onClose={handleModalClose} />
      <WithdrawModal open={openedModal === 'WITHDRAW'} onClose={handleModalClose} />
    </div>
  );
}
