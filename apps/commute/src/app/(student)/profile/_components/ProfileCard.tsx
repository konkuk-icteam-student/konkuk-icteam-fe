import { StateChip } from '@konkuk-icteam-fe/design-system/ui';
import type { MyPage } from '@/shared/apis/student/mypage';

type ProfileCardProps = {
  myPage: MyPage;
};

const EMPTY_LABEL = '-';

export default function ProfileCard({
  myPage: { userName, organizationName, studentId, department },
}: ProfileCardProps) {
  const infoItems = [
    { label: '부서', value: organizationName },
    { label: '학번', value: studentId ?? EMPTY_LABEL },
    { label: '학과', value: department ?? EMPTY_LABEL },
  ];

  return (
    <section
      aria-label='내 정보'
      className='flex flex-col gap-[1.6rem] rounded-[0.6rem] border border-gray-50 p-[2rem]'
    >
      <div className='flex items-center justify-between gap-[1.2rem] border-b border-gray-50 pb-[1.6rem]'>
        <p className='font-18-bd text-black'>
          {userName}
          <span className='caption-12-md ml-[0.2rem] text-gray-400'>님</span>
        </p>
        {/* 서버의 역할 이름(roleName)은 '학생'이라 시안 문구를 그대로 적는다. 이 화면은 근로학생만 쓴다 */}
        <StateChip label='근로장학생' tone='blue' />
      </div>
      <dl className='caption-14-md flex flex-col gap-[1rem]'>
        {infoItems.map(({ label, value }) => (
          <div key={label} className='flex justify-between gap-[1.2rem]'>
            <dt className='shrink-0 text-gray-400'>{label}</dt>
            <dd className='text-right text-black'>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
