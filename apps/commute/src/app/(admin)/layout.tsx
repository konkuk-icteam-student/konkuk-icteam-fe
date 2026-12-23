import AdminNav from './_components/AdminNav';
import AdminHeader from './_components/header/AdminHeader';

const NAV_SPACE_CLASS_NAME = 'pl-[12rem]';

// 데스크톱 전용
export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <div className='bg-black-1 min-h-screen min-w-[128rem]'>
      <AdminNav />
      <div className={`flex min-h-screen flex-col pt-[2.4rem] pr-[2.4rem] ${NAV_SPACE_CLASS_NAME}`}>
        <AdminHeader />
        <main className='flex-1'>{children}</main>
      </div>
    </div>
  );
}
