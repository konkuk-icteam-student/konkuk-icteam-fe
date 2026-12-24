import PageClient from './page.client';
import { connection } from 'next/server';

export default async function StudentsPage() {
  await connection();
  return <PageClient />;
}
