import { connection } from 'next/server';
import PageClient from './page.client';

export default async function StudentsPage() {
  // 목록의 기준일이 빌드한 날로 굳지 않게 요청할 때 그린다
  await connection();

  return (
    <div className='mx-auto flex w-full flex-col gap-[2rem] p-[3.4rem]'>
      <h1 className='title-23-eb text-black'>근무인원 정보</h1>
      <PageClient />
    </div>
  );
}
