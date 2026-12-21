import { Header } from './_components';
import PageClient from './page.client';

export default function Page() {
  return (
    <main className='bg-black-1 relative min-h-screen w-full p-[2rem] pb-[11rem] text-black'>
      <Header />
      <PageClient />
    </main>
  );
}
