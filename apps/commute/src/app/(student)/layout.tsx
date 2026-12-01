import BottomNav from '@/shared/ui/bottom-nav/BottomNav';
import ClientOnly from '@/shared/ui/client-only/ClientOnly';

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <div className='mx-auto flex min-h-screen max-w-[45rem] justify-center'>
      <ClientOnly>{children}</ClientOnly>
      <BottomNav />
    </div>
  );
}
