import type { Metadata } from 'next';
import { IconInfo, IconLock } from '@konkuk-icteam-fe/design-system/assets';
import PasswordResetForm from './PasswordResetForm';

export const metadata: Metadata = {
  title: '비밀번호 재설정 | Commute',
};

// 관리자가 비밀번호를 초기화하면 서버가 학교 메일로 보내는 링크(/password-reset?token=)로 들어온다
export default async function PasswordResetPage({ searchParams }: PageProps<'/password-reset'>) {
  const { token } = await searchParams;

  return (
    <div className='flex flex-col gap-[3.2rem]'>
      <header className='flex flex-col items-center gap-[1.6rem] text-center'>
        <div
          aria-hidden='true'
          className='bg-blue text-black-1 flex h-[4.8rem] w-[4.8rem] items-center justify-center rounded-full'
        >
          <IconLock className='h-[2.4rem] w-[2.4rem]' />
        </div>
        <div className='flex flex-col gap-[0.8rem]'>
          <h1 className='title-20-bd text-black'>비밀번호 재설정</h1>
          <p className='caption-14-md whitespace-pre-line text-gray-400'>
            {'관리자가 비밀번호를 초기화했어요.\n앞으로 사용할 새 비밀번호를 정해 주세요.'}
          </p>
        </div>
      </header>
      <div className='flex items-center gap-[0.6rem] rounded-[0.8rem] bg-gray-50 px-[1.4rem] py-[1.2rem]'>
        {/* IconInfo는 '!' 모양이라, 시안의 'i' 모양이 되게 뒤집는다 */}
        <IconInfo aria-hidden className='h-[1.4rem] w-[1.4rem] shrink-0 rotate-180 text-gray-500' />
        <p id='password-rule' className='caption-12-md text-gray-700'>
          영문과 숫자를 섞어 8자 이상으로 정해 주세요
        </p>
      </div>
      <PasswordResetForm token={typeof token === 'string' ? token : ''} />
    </div>
  );
}
