import type { Metadata } from 'next';
import { getOrganizations } from '../_apis/organizations';
import SignupForm from './SignupForm';

export const metadata: Metadata = {
  title: '회원가입 | Commute',
};

export default function SignupPage() {
  const organizations = getOrganizations();

  return (
    <div className='flex flex-col gap-[3.2rem]'>
      <SignupForm organizations={organizations} />
    </div>
  );
}
