import PageClient from './page.client';

export default function StudentsPage() {
  return (
    <div className='mx-auto flex w-full flex-col gap-[2rem] p-[3.4rem]'>
      <h1 className='title-23-eb text-black'>근무인원 정보</h1>
      <PageClient />
    </div>
  );
}
