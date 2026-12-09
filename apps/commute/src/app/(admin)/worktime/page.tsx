import PageClient from './page.client';

export default function Page() {
  return (
    <div className='mx-auto grid w-full max-w-[160rem] grid-cols-[minmax(0,1fr)_38rem] items-start gap-[2.4rem] p-[3.4rem]'>
      <PageClient />
    </div>
  );
}
