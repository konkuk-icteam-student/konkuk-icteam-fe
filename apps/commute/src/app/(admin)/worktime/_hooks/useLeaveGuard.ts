import { useEffect } from 'react';

export default function useLeaveGuard(isEnabled: boolean, onLeaveAttempt: (href: string) => void) {
  useEffect(() => {
    if (!isEnabled) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();

    const handleLinkClick = (event: MouseEvent) => {
      const isModified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
      if (isModified || event.button !== 0) return;

      const anchor = (event.target as Element | null)?.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target === '_blank') return;
      const url = new URL(anchor.href);
      const isOtherSite = url.origin !== window.location.origin;
      const isSamePath = url.pathname === window.location.pathname;
      if (isOtherSite || isSamePath) return;

      event.preventDefault();
      event.stopPropagation();
      onLeaveAttempt(`${url.pathname}${url.search}`);
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('click', handleLinkClick, true);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('click', handleLinkClick, true);
    };
  }, [isEnabled, onLeaveAttempt]);
}
