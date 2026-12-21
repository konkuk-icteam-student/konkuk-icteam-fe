import { useState } from 'react';
import { toISO } from '@konkuk-icteam-fe/design-system/date';
import { getMe } from '@/shared/apis/student/me';
import {
  getDailyTodos,
  updateTodoCompletion,
  type DailyTodo,
  type TodoPeriod,
} from '@/shared/apis/student/todos';

// 고른 날짜·시간대의 업무와 근무자
const useDailyTodos = (date: Date, period: TodoPeriod) => {
  const [me] = useState(() => getMe());

  // 내가 체크해서 바뀐 업무 ('YYYY-MM-DD:todoId' → 업무)
  const [updatedTodos, setUpdatedTodos] = useState<Record<string, DailyTodo>>({});
  const dateKey = toISO(date);

  const { morning, afternoon } = getDailyTodos({ date });
  const { todos, workers } = period === 'MORNING' ? morning : afternoon;

  const isCheckable =
    dateKey === toISO(new Date()) &&
    workers.some(({ members }) => members.some(({ memberId }) => memberId === me.userId));

  const handleToggleTodo = (todo: DailyTodo) => {
    const { todo: updatedTodo } = updateTodoCompletion({
      todoId: todo.todoId,
      date,
      isCompleted: !todo.isCompleted,
    });

    setUpdatedTodos((prev) => ({ ...prev, [`${dateKey}:${todo.todoId}`]: updatedTodo }));
  };

  return {
    myUserId: me.userId,
    todos: todos.map((todo) => updatedTodos[`${dateKey}:${todo.todoId}`] ?? todo),
    workers,
    isCheckable,
    handleToggleTodo,
  };
};

export default useDailyTodos;
