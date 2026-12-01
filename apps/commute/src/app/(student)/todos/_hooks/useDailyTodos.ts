import { useState } from 'react';
import { toISO } from '@konkuk-icteam-fe/design-system/date';
import { getMe } from '@/app/(student)/_apis/me';
import {
  getDailyTodos,
  updateTodoCompletion,
  type DailyTodo,
  type TodoPeriod,
} from '@/app/(student)/_apis/todos';
import { getWorkApplicationSettings } from '@/app/(student)/_apis/workApplications';
import { getWorkSchedules } from '@/app/(student)/_apis/workSchedules';
import { checkUnavailableSlot } from '@/shared/utils/slot';
import { getSlotPeriod } from '../_utils/period';

// 고른 날짜·시간대의 업무와 근무 칸
const useDailyTodos = (date: Date, period: TodoPeriod) => {
  const [me] = useState(() => getMe());

  // 그날 근무 칸. 그 달 근로신청 기준의 근무 불가 시간대(예: 점심시간) 칸은 뺀다
  const { settings } = getWorkApplicationSettings({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
  });
  const slots = (getWorkSchedules({ startDate: date, endDate: date }).days[0]?.slots ?? []).filter(
    ({ start }) => !checkUnavailableSlot(start, settings?.unavailableTimeRanges ?? []),
  );

  // 내가 체크해서 바뀐 업무 ('YYYY-MM-DD:todoId' → 업무). 날짜를 바꿔 다시 와도 남아 있다
  const [updatedTodos, setUpdatedTodos] = useState<Record<string, DailyTodo>>({});
  const dateKey = toISO(date);

  const todos = getDailyTodos({ date })
    .todos.filter((todo) => todo.period === period)
    .map((todo) => updatedTodos[`${dateKey}:${todo.todoId}`] ?? todo);
  const periodSlots = slots.filter(({ start }) => getSlotPeriod(start) === period);
  // 그 시간대에 내 근무가 있어야 업무를 체크할 수 있다
  const isOnDuty = periodSlots.some(({ users }) =>
    users.some(({ userId }) => userId === me.userId),
  );

  const handleToggleTodo = (todo: DailyTodo) => {
    const updatedTodo = updateTodoCompletion({
      todoId: todo.todoId,
      date,
      isCompleted: !todo.isCompleted,
    });

    setUpdatedTodos((prev) => ({ ...prev, [`${dateKey}:${todo.todoId}`]: updatedTodo }));
  };

  return { myUserId: me.userId, todos, periodSlots, isOnDuty, handleToggleTodo };
};

export default useDailyTodos;
