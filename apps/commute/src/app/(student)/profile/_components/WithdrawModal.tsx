import { useRouter } from 'next/navigation';
import { ConfirmModal } from '@konkuk-icteam-fe/design-system/ui';
import { withdraw } from '@/shared/apis/student/mypage';
import { ROUTES } from '@/shared/constants/routes';

type WithdrawModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function WithdrawModal({ open, onClose }: WithdrawModalProps) {
  const router = useRouter();

  // 탈퇴한 뒤 뒤로 가기로 마이페이지에 돌아오지 않도록 방문 기록을 로그인 화면으로 바꿔 끼운다
  const handleWithdraw = () => {
    withdraw();
    router.replace(ROUTES.LOGIN);
  };

  return (
    <ConfirmModal
      open={open}
      handleOpenChange={(nextOpen) => !nextOpen && onClose()}
      title='탈퇴하시겠습니까?'
      description='탈퇴 버튼 선택 시, 계정은 삭제되며 복구되지 않습니다.'
      descriptionClassName='text-center'
      buttons={[
        { label: '취소', size: 'medium', tone: 'subtle_2', color: 'gray' },
        { label: '탈퇴', size: 'medium', color: 'red', onClick: handleWithdraw },
      ]}
    />
  );
}
