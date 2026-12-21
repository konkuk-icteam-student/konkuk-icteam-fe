import PageClient from './page.client';

export default async function TodosPage({ searchParams }: PageProps<'/todos'>) {
  const { period } = await searchParams;

  return (
    <main className='bg-black-1 min-h-screen w-full px-[2rem] pb-[11rem]'>
      <PageClient periodParam={typeof period === 'string' ? period : undefined} />
    </main>
  );
}
