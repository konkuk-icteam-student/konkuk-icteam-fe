import { parseStatusFilter } from './_utils/statusFilter';
import PageClient from './page.client';

export default async function Page({ searchParams }: PageProps<'/change-requests'>) {
  const { status } = await searchParams;

  return <PageClient statusFilter={parseStatusFilter(status)} />;
}
