import { connection } from 'next/server';
import PageClient from './page.client';

export default async function Page() {
  // 처음 보여 줄 달을 오늘 날짜로 정하므로, 빌드한 날로 굳지 않게 요청할 때 그린다
  await connection();

  return (
    <main className='bg-black-1 min-h-screen w-full px-[2rem] py-[2.4rem]'>
      <PageClient />
    </main>
  );
}
