import { useReducer } from 'react';
import { PERIOD_LABEL, toPeriodRecord } from '@/shared/constants/period';
import type { GetDailyAttendancesResponse } from '@/shared/apis/admin/attendances';
import {
  assignTodo,
  createTodo,
  deleteTodo,
  getTodoCandidates,
  getTodos,
  updateTodo,
  type AssignTodoRequest,
  type TodoPeriod,
} from '@/shared/apis/admin/todos';

// 업무 하나에 정하는 시작 시각과 맡을 사람
export type TodoAssignment = Omit<AssignTodoRequest, 'date'>;

// 고른 날짜의 업무 목록과, 업무를 조회·추가·지정·수정·옮기기·삭제하는 동작
export default function useTodos(
  date: Date,
  { morning, afternoon }: GetDailyAttendancesResponse,
  onNotify: (message: string) => void,
) {
  // TODO: 낙관적 업데이트로 바꾸면 refresh를 뺀다. 지금은 저장한 뒤 목록을 다시 불러오게 한다
  const [, refresh] = useReducer((count: number) => count + 1, 0);

  const { morningTodos, afternoonTodos } = getTodos({ date });
  const todosByPeriod = toPeriodRecord(morningTodos, afternoonTodos);

  // 업무 시간대 칸 중 근무자가 있는 칸의 시각만 시작 시각으로 고를 수 있다
  const getStartTimes = (period: TodoPeriod) =>
    toPeriodRecord(morning, afternoon)
      [period].filter(({ workScheduleIds }) => workScheduleIds.length > 0)
      .map(({ time }) => time);

  // 그 시작 시각에 근무해서 업무를 맡을 수 있는 사람
  const getCandidates = ({ todoId, startTime }: Omit<TodoAssignment, 'memberIds'>) =>
    getTodoCandidates({ todoId, date, startTime }).candidates;

  const handleCreate = (title: string, period: TodoPeriod) => {
    createTodo({ title, period });
    refresh();
    onNotify(`${PERIOD_LABEL[period]} 업무를 추가했어요.`);
  };

  const handleAssign = (assignment: TodoAssignment) => {
    assignTodo({ ...assignment, date });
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
    handleCreate,
    handleDelete,
    handleMove,
    handleRename,
  };

  return { todosByPeriod, handlers };
}

export type TodoHandlers = ReturnType<typeof useTodos>['handlers'];
