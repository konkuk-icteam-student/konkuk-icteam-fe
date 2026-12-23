'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@konkuk-icteam-fe/design-system/ui';
import { ROUTES } from '@/shared/constants/routes';

export default function BackToLoginButton() {
  const router = useRouter();

  return (
    <Button color='black' onClick={() => router.push(ROUTES.LOGIN)}>
      로그인 화면으로
    </Button>
  );
}
