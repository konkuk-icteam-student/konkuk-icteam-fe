import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import { DEFAULT_UNAVAILABLE_TIME_RANGES } from '@/shared/constants/slot';
import { convertDateToTime, MINUTES_PER_HOUR, type TimeRange } from '@/shared/utils/time';
import {
  getWorkApplication,
  saveWorkApplication,
  type WorkApplicationSettings,
} from '@/shared/apis/admin/workApplications';
import { useWorkApplication } from '../../_components/WorkApplicationProvider';
import getHoursLimits from '../../_utils/getHoursLimits';
import {
  workApplicationSchema,
  type WorkApplication,
  type WorkApplicationInput,
} from '../_lib/workApplicationSchema';

// 근로신청을 처음 열 때와 연 기준을 고칠 때 버튼·확인 모달·알림 문구
const SUBMIT_COPY = {
  OPEN: {
    submitLabel: '신청 받기',
    confirmTitle: (month: number) => `${month}월 근로신청을 열까요?`,
    confirmDescription: '신청 기간 동안 근로장학생이 근무 시간을 신청할 수 있어요.',
    confirmLabel: '열기',
    successMessage: (month: number) => `${month}월 근로신청을 열었어요.`,
    failureMessage: '근로신청을 열지 못했어요. 잠시 후 다시 시도해 주세요.',
  },
  EDIT: {
    submitLabel: '수정 저장',
    confirmTitle: (month: number) => `${month}월 근로신청 기준을 수정할까요?`,
    confirmDescription: '이미 들어온 근로신청은 그대로 남아요.',
    confirmLabel: '저장',
    successMessage: (month: number) => `${month}월 근로신청 기준을 수정했어요.`,
    failureMessage: '근로신청 기준을 수정하지 못했어요. 잠시 후 다시 시도해 주세요.',
  },
} as const;

// 아직 열지 않은 달의 빈 폼. 열 때마다 새로 만들어 시간대 배열을 나눠 쓰지 않는다
const createEmptyForm = (): WorkApplicationInput => ({
  applyDate: { startDate: '', endDate: '', startTime: '', endTime: '' },
  maxWorkers: null,
  weeklyHoursLimit: { min: null, max: null },
  monthlyHoursLimit: { min: null, max: null },
  unavailableDates: [],
  // 새 달은 점심시간을 기본으로 넣어 둔다
  unavailableTimeRanges: DEFAULT_UNAVAILABLE_TIME_RANGES.map((range) => ({ ...range })),
});

// 날짜(YYYY-MM-DD)와 시각(HH:mm)을 하나의 Date로 합친다
const combineDateTime = (dateKey: string, time: string) => {
  const date = parseISO(dateKey);
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  date.setHours(hours, minutes, 0, 0);

  return date;
};

// 폼 값 → 저장 API 설정. 폼은 시간, API는 분 단위다
const toSettings = ({
  applyDate,
  maxWorkers,
  weeklyHoursLimit,
  monthlyHoursLimit,
  unavailableDates,
  unavailableTimeRanges,
}: WorkApplication): WorkApplicationSettings => ({
  applyStartAt: combineDateTime(applyDate.startDate, applyDate.startTime),
  applyEndAt: combineDateTime(applyDate.endDate, applyDate.endTime),
  maxConcurrentWorkers: maxWorkers,
  weeklyMinMinutes: weeklyHoursLimit.min * MINUTES_PER_HOUR,
  weeklyMaxMinutes: weeklyHoursLimit.max * MINUTES_PER_HOUR,
  monthlyMinMinutes: monthlyHoursLimit.min * MINUTES_PER_HOUR,
  monthlyMaxMinutes: monthlyHoursLimit.max * MINUTES_PER_HOUR,
  unavailableDates,
  unavailableTimeRanges,
});

// 저장된 설정 → 폼 값. 이미 연 달의 기준을 폼에 채울 때 쓴다
const toFormValues = (settings: WorkApplicationSettings): WorkApplicationInput => {
  const { weekly, monthly } = getHoursLimits(settings);

  return {
    applyDate: {
      startDate: toISO(settings.applyStartAt),
      endDate: toISO(settings.applyEndAt),
      startTime: convertDateToTime(settings.applyStartAt),
      endTime: convertDateToTime(settings.applyEndAt),
    },
    maxWorkers: settings.maxConcurrentWorkers,
    weeklyHoursLimit: weekly,
    monthlyHoursLimit: monthly,
    unavailableDates: settings.unavailableDates,
    unavailableTimeRanges: settings.unavailableTimeRanges,
  };
};

const toNullableNumber = (value: string) => (value === '' ? null : Number(value));

// 그 달 근로신청 기준 폼. 신청을 열거나, 이미 연 신청의 기준을 고쳐 저장한다
export default function useWorkApplicationForm() {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  // 이미 연 달은 저장된 기준을 채워 둔다. 고쳐 저장해도 들어온 근로신청은 그대로 남는다
  const {
    yearMonth,
    application: { isConfigured: isOpened, settings },
    finishEditing,
    showToast,
  } = useWorkApplication();
  const copy = SUBMIT_COPY[isOpened ? 'EDIT' : 'OPEN'];
  const {
    handleSubmit,
    setValue,
    trigger,
    control,
    formState: { errors },
  } = useForm<WorkApplicationInput, unknown, WorkApplication>({
    resolver: zodResolver(workApplicationSchema),
    defaultValues: settings ? toFormValues(settings) : createEmptyForm(),
    mode: 'onChange',
  });

  const formData = useWatch({ control, compute: (values: WorkApplicationInput) => values });

  const handleApplyDateChange = (value: WorkApplication['applyDate']) => {
    setValue('applyDate', value, { shouldValidate: true });
  };

  const handleMaxWorkersChange = (value: string) => {
    setValue('maxWorkers', toNullableNumber(value), { shouldValidate: true });
  };

  const handleHoursLimitChange = (
    name: 'weeklyHoursLimit' | 'monthlyHoursLimit',
    key: 'min' | 'max',
    value: string,
  ) => {
    setValue(`${name}.${key}`, toNullableNumber(value));
    // 묶음 이름만 검증하면 RHF가 하위 칸 에러를 지워서, 묶음(최소 ≤ 최대·주간 ≤ 월간) 다음에 하위 칸을 검증한다
    // 주간을 고쳐도 월간 에러가 바뀌어서 두 묶음을 다 검증한다
    void trigger(
      (['weeklyHoursLimit', 'monthlyHoursLimit'] as const).flatMap((group) => [
        group,
        `${group}.min` as const,
        `${group}.max` as const,
      ]),
    );
  };

  const handleUnavailableDatesChange = (dates: Date[]) => {
    setValue('unavailableDates', dates, { shouldValidate: true });
  };

  const handleUnavailableTimeRangesChange = (timeRanges: TimeRange[]) => {
    setValue('unavailableTimeRanges', timeRanges, { shouldValidate: true });
  };

  const formHandlers = {
    handleApplyDateChange,
    handleMaxWorkersChange,
    handleHoursLimitChange,
    handleUnavailableDatesChange,
    handleUnavailableTimeRangesChange,
  };

  // 칸을 다 채웠으면 확인 모달부터 띄운다
  const handleSubmitForm = handleSubmit(() => setIsConfirmOpen(true));

  // 확인하면 저장하고 기준 보기로 돌아간다. 저장된 근로신청을 넘겨 요약 슬롯도 새 기준을 읽게 한다
  const handleConfirmSubmit = handleSubmit((data) => {
    try {
      saveWorkApplication({ ...yearMonth, settings: toSettings(data) });
      setIsConfirmOpen(false);
      // 저장 응답에는 설정 값이 없어서 다시 불러온다
      finishEditing(getWorkApplication(yearMonth));
      showToast(copy.successMessage(yearMonth.month));
    } catch {
      showToast(copy.failureMessage, 'error');
    }
  });

  return {
    handleSubmitForm,
    handleConfirmSubmit,
    handleCancel: () => finishEditing(),
    isConfirmOpen,
    setIsConfirmOpen,
    isOpened,
    yearMonth,
    copy,
    errors,
    formData,
    formHandlers,
  };
}
