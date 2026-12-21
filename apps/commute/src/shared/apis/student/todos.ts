import {
  parseApiDate,
  parseApiDateTime,
  parseApiTime,
  toApiDate,
  type ApiJson,
  type TimeString,
} from '../common';
import { getPeriodTodosMock, updateTodoCompletionMock } from '../mock/student/todos';

// 업무 시간대. 12시 전에 시작하는 근무는 오전, 나머지는 오후 (관리자 TodoPeriod와 같다)
// 배열에서 타입을 만들어서, 시간대를 차례로 돌 때도 이 배열을 쓴다
export const TODO_PERIODS = ['MORNING', 'AFTERNOON'] as const;

export type TodoPeriod = (typeof TODO_PERIODS)[number];

export type TodoMember = {
  memberId: number;
  name: string;
};

// 그날 업무 한 건. 관리자가 만든 반복 업무에 그날 담당자와 완료 여부를 붙인 것
export type DailyTodo = {
  todoId: number;
  title: string;
  // 관리자가 그날 이 업무를 맡긴 근로학생. 아무도 맡기지 않았으면 빈 배열이고, 그 시간대 근무자 누구나 한다
  assignees: TodoMember[];
  isCompleted: boolean;
  // 완료한 사람과 시각. 완료하지 않았으면 null
  completedBy: TodoMember | null;
  completedAt: Date | null;
};

// 30분 칸 하나의 근무자
export type TodoWorker = {
  time: TimeString;
  count: number;
  members: TodoMember[];
};

// 한 시간대의 업무와 근무자
export type PeriodTodos = {
  completedCount: number;
  totalCount: number;
  todos: DailyTodo[];
  workers: TodoWorker[];
};

export type GetDailyTodosRequest = {
  date: Date;
};

export type GetDailyTodosResponse = {
  date: Date;
  morning: PeriodTodos;
  afternoon: PeriodTodos;
};

// 오늘 업무를 완료하거나 완료를 취소한다. 완료한 사람은 로그인한 근로학생이다
export type UpdateTodoCompletionRequest = {
  todoId: number;
  date: Date;
  isCompleted: boolean;
};

export type UpdateTodoCompletionResponse = {
  period: TodoPeriod;
  completedCount: number;
  totalCount: number;
  todo: DailyTodo;
};

const toDailyTodo = (json: ApiJson<DailyTodo>): DailyTodo => ({
  ...json,
  completedAt: json.completedAt ? parseApiDateTime(json.completedAt) : null,
});

const toPeriodTodos = (json: ApiJson<PeriodTodos>): PeriodTodos => ({
  ...json,
  todos: json.todos.map(toDailyTodo),
  workers: json.workers.map((worker) => ({ ...worker, time: parseApiTime(worker.time) })),
});

/**
 * GET /api/v1/todos?date=
 * 그날 오전·오후 업무와 근무자
 */
export const getDailyTodos = ({ date }: GetDailyTodosRequest): GetDailyTodosResponse => {
  const json = getPeriodTodosMock(toApiDate(date));

  return {
    date: parseApiDate(json.date),
    morning: toPeriodTodos(json.morning),
    afternoon: toPeriodTodos(json.afternoon),
  };
};

/**
 * PATCH /api/v1/todos/{todoId}/completion
 * body: { date, isCompleted }. 오늘 업무만 체크할 수 있다
 */
export const updateTodoCompletion = ({
  todoId,
  date,
  isCompleted,
}: UpdateTodoCompletionRequest): UpdateTodoCompletionResponse => {
  const json = updateTodoCompletionMock(todoId, toApiDate(date), isCompleted);

  return { ...json, todo: toDailyTodo(json.todo) };
};
