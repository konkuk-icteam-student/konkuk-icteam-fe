import { useReducer } from 'react';
import { parseISO } from '@konkuk-icteam-fe/design-system/date';
import type { TimeString } from '@/app/(student)/_apis/common';
import { PERIOD_LABEL } from '../../_constants/period';
import { getDailyAttendances } from '../../_apis/attendances';
import {
  assignTodo,
  deleteTodo,
  getTodoCandidates,
  getTodos,
  updateTodo,
  type AdminTodo,
  type TodoPeriod,
} from '../../_apis/todos';

// 고른 날짜의 업무 목록과, 업무를 조회·지정·수정·옮기기·삭제하는 동작
export default function useTodos(dateKey: string, onNotify: (message: string) => void) {
  // TODO: 낙관적 업데이트로 바꾸면 refresh를 뺀다. 지금은 저장한 뒤 목록을 다시 불러오게 한다
  const [, refresh] = useReducer((count: number) => count + 1, 0);

  const date = parseISO(dateKey);
  const { morningTodos, afternoonTodos } = getTodos({ date });
  const todosByPeriod: Record<TodoPeriod, AdminTodo[]> = {
    MORNING: morningTodos,
    AFTERNOON: afternoonTodos,
  };

  // 업무 시간대 칸 중 근무자가 있는 칸의 시각만 시작 시각으로 고를 수 있다
  const getStartTimes = (period: TodoPeriod) => {
    const { morning, afternoon } = getDailyAttendances({ date });

    return (period === 'MORNING' ? morning : afternoon)
      .filter(({ workScheduleIds }) => workScheduleIds.length > 0)
      .map(({ time }) => time);
  };

  // 그 시작 시각에 근무해서 업무를 맡을 수 있는 사람
  const getCandidates = (todoId: number, startTime: TimeString) =>
    getTodoCandidates({ todoId, date, startTime }).candidates;

  const handleAssign = (todoId: number, startTime: TimeString, memberIds: number[]) => {
    assignTodo({ todoId, date, startTime, memberIds });
    refresh();
  };

  const handleRename = (todoId: number, title: string) => {
    updateTodo({ todoId, title });
    refresh();
    onNotify('업무를 수정했어요.');
  };

  const handleMove = (todoId: number, period: TodoPeriod) => {
    updateTodo({ todoId, period });
    refresh();
    onNotify(`${PERIOD_LABEL[period]} 업무로 옮겼어요.`);
  };

  const handleDelete = (todoId: number) => {
    deleteTodo({ todoId });
    refresh();
    onNotify('업무를 삭제했어요.');
  };

  const handlers = {
    getStartTimes,
    getCandidates,
    handleAssign,
    handleDelete,
    handleMove,
    handleRename,
  };

  return { todosByPeriod, handlers };
}

export type TodoHandlers = ReturnType<typeof useTodos>['handlers'];
