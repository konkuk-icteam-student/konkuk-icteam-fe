'use client';

import { createContext, useContext } from 'react';
import { useToast } from '@/shared/hooks/useToast';

type ShowToast = ReturnType<typeof useToast>['showToast'];

const AuthToastContext = createContext<ShowToast | null>(null);

type AuthToastProviderProps = {
  children: React.ReactNode;
};

// 화면을 옮겨도 알림이 남도록, 인증 화면들이 함께 쓰는 레이아웃에서 띄운다
export const AuthToastProvider = ({ children }: AuthToastProviderProps) => {
  const { showToast, toast } = useToast(5000);

  return (
    <AuthToastContext value={showToast}>
      {children}
      {toast}
    </AuthToastContext>
  );
};

export const useAuthToast = () => {
  const showToast = useContext(AuthToastContext);
  if (!showToast) throw new Error('useAuthToast는 AuthToastProvider 안에서만 쓸 수 있습니다.');

  return showToast;
};
