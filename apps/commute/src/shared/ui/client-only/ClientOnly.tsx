'use client';

import { useSyncExternalStore, type ReactNode } from 'react';

const subscribe = () => () => {};

// 브라우저에서만 그린다. 화면이 "오늘"을 기준으로 그려지는데, 서버(빌드 시점·UTC)에서 그리면
// 빌드한 날짜가 HTML에 박혀 브라우저 날짜와 어긋난다
export default function ClientOnly({ children }: { children: ReactNode }) {
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return isClient ? children : null;
}
