'use client';

import { useRouter } from 'next/navigation';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { Modal } from '@konkuk-icteam-fe/design-system/ui';
import { logout } from '@/shared/apis/auth';
import { ROUTES } from '@/shared/constants/routes';

type LogoutModalProps = {
  open: boolean;
  onClose: () => void;
};

// 디자인 시스템 Button(medium)은 위아래가 더 두꺼워서 피그마 높이에 맞춰 덧씌운다
const BUTTON_CLASS_NAME = 'flex-1 py-[0.8rem]';

// 흰 바탕에 회색 테두리 버튼. Button에 이 모양(tone)이 없어 subtle_2 위에 덧씌운다. #d1d1d6은 색 토큰에 없다
const OUTLINE_BUTTON_CLASS_NAME = 'bg-black-1 border border-[#d1d1d6] text-gray-700';

// 로그아웃 전에 한 번 더 묻는다. 관리자 화면에서도 함께 쓸 수 있게 공용으로 둔다.
// ConfirmModal은 버튼 className을 덮어써서 테두리 버튼을 만들 수 없어, 같은 Modal 조각으로 직접 짠다
export default function LogoutModal({ open, onClose }: LogoutModalProps) {
  const router = useRouter();

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) onClose();
  };

  // 로그아웃한 뒤 뒤로 가기로 보던 화면에 돌아오지 않도록 방문 기록을 로그인 화면으로 바꿔 끼운다
  const handleLogout = () => {
    logout();
    router.replace(ROUTES.LOGIN);
  };

  return (
    <Modal
      open={open}
      handleOpenChange={handleOpenChange}
      showCloseButton={false}
      className='flex w-[36rem] flex-col items-center gap-[2.4rem] rounded-[1.2rem] border-gray-50 p-[2.8rem] shadow-[0_0.8rem_2.4rem_0_rgb(0_0_0_/_0.1)] sm:max-w-none'
    >
      <Modal.Title className='font-18-bd text-black'>로그아웃 하시겠습니까?</Modal.Title>
      {/* 화면에는 없지만 스크린리더가 창을 열 때 무슨 일이 생기는지 함께 읽도록 설명을 둔다 */}
      <Modal.Description className='sr-only'>
        로그아웃하면 로그인 화면으로 이동해요.
      </Modal.Description>
      <Modal.Footer className='w-full flex-row gap-[0.8rem]'>
        <Modal.Button
          label='취소'
          size='medium'
          tone='subtle_2'
          color='gray'
          className={cn(BUTTON_CLASS_NAME, OUTLINE_BUTTON_CLASS_NAME)}
        />
        <Modal.Button
          label='로그아웃'
          size='medium'
          color='blue'
          onClick={handleLogout}
          className={BUTTON_CLASS_NAME}
        />
      </Modal.Footer>
    </Modal>
  );
}
