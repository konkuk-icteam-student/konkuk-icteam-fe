import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import {
  createNoticeSchema,
  defaultNoticeFormValues,
  type NoticeFormValues,
} from '../_lib/noticeSchema';

// TODO: react-query 도입 후 등록 성공 시 공지 목록 쿼리키 무효화
// onRegistered: 등록을 마친 뒤 할 일 (쓰는 칸 닫기 등)
export default function useNoticeForm(
  onNotify: (message: string) => void,
  onRegistered?: () => void,
) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const {
    formState: { errors, isValid },
    handleSubmit,
    reset,
    setValue,
    control,
  } = useForm<NoticeFormValues>({
    resolver: zodResolver(createNoticeSchema(parseISO(toISO(new Date())))),
    mode: 'onChange',
    defaultValues: defaultNoticeFormValues,
  });

  const { title, startDate, endDate, content } = useWatch({ control });

  const handleTitleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setValue('title', event.target.value, { shouldDirty: true, shouldValidate: true });
  };

  const handlePeriodChange = (startDateKey: string, endDateKey: string) => {
    setValue('startDate', parseISO(startDateKey), { shouldDirty: true, shouldValidate: true });
    setValue('endDate', parseISO(endDateKey), { shouldDirty: true, shouldValidate: true });
  };

  const handleContentChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue('content', event.target.value, { shouldDirty: true, shouldValidate: true });
  };

  const handleNoticeSubmit = handleSubmit(() => setIsConfirmOpen(true));

  const handleRegisterConfirm = handleSubmit((values) => {
    //TODOS: API POST
    setIsConfirmOpen(false);
    onNotify('공지사항을 등록했어요.');
    reset();
    onRegistered?.();
  });

  const formState = {
    values: {
      title: title ?? '',
      startDateKey: startDate ? toISO(startDate) : '',
      endDateKey: endDate ? toISO(endDate) : '',
      content: content ?? '',
    },
    errors: {
      title: errors.title?.message,
      period: errors.startDate?.message ?? errors.endDate?.message,
      content: errors.content?.message,
    },
    isValid,
    isConfirmOpen,
  };

  const handlers = {
    handleTitleChange,
    handlePeriodChange,
    handleContentChange,
    handleNoticeSubmit,
    handleConfirmOpenChange: setIsConfirmOpen,
    handleRegisterConfirm,
  };

  return {
    formState,
    handlers,
  };
}
