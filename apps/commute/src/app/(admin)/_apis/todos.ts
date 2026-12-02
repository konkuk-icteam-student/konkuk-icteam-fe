import {
  parseApiDate,
  parseApiTime,
  toApiDate,
  toApiTime,
  type ApiJson,
  type TimeString,
} from '@/app/(student)/_apis/common';
import type { TodoPeriod } from '@/app/(student)/_apis/todos';
import { getDailyTodosMock } from '@/app/(student)/_apis/mock/todos';
import { getDailyAttendancesMock } from './mock/attendances';
import {
  assignTodoMock,
  createTodoMock,
  deleteTodoMock,
  getAdminTodosMock,
  getTodoCandidatesMock,
  updateTodoMock,
} from './mock/todos';

// 업무 시간대는 근로학생 API(shared/apis/todos)와 같다
export type { TodoPeriod } from '@/app/(student)/_apis/todos';

// 날마다 반복하는 업무
export type Todo = {
  todoId: number;
  title: string;
  period: TodoPeriod;
};

// 업무를 맡은 근로학생
export type TodoAssignee = {
  memberId: number;
  name: string;
};

// 그날 업무 하나의 지정 현황
export type AdminTodo = Todo & {
  // 업무 시작 시각. 아직 정하지 않았으면 null
  startTime: TimeString | null;
  assignees: TodoAssignee[];
  isCompleted: boolean;
};

export type GetTodosRequest = {
  date: Date;
};

export type GetTodosResponse = {
  date: Date;
  morningWorkerCount: number;
  afternoonWorkerCount: number;
  morningTodos: AdminTodo[];
  afternoonTodos: AdminTodo[];
};

// 추가한 업무는 날마다 반복된다
export type CreateTodoRequest = {
  title: string;
  period: TodoPeriod;
};

export type CreateTodoResponse = Todo;

// 바꿀 필드만 보낸다
export type UpdateTodoRequest = Pick<Todo, 'todoId'> & Partial<Omit<Todo, 'todoId'>>;

export type UpdateTodoResponse = Todo;

export type DeleteTodoRequest = {
  todoId: number;
};

// 그날 업무 하나에 시작 시각과 근로학생을 정한다. memberIds가 빈 배열이면 시각만 정하고 사람은 비워 둔다
export type AssignTodoRequest = {
  todoId: number;
  date: Date;
  startTime: TimeString;
  memberIds: number[];
};

export type AssignTodoResponse = {
  todoId: number;
  date: Date;
  startTime: TimeString;
  assignees: TodoAssignee[];
};

export type GetTodoCandidatesRequest = {
  todoId: number;
  date: Date;
  startTime: TimeString;
};

// 그 시각에 근무하는 근로학생. assignedCount는 지금까지 이 업무를 맡은 횟수
export type TodoCandidate = TodoAssignee & {
  assignedCount: number;
  isAssigned: boolean;
};

export type GetTodoCandidatesResponse = {
  todoId: number;
  date: Date;
  startTime: TimeString;
  candidates: TodoCandidate[];
};

const toAdminTodo = (json: ApiJson<AdminTodo>): AdminTodo => ({
  ...json,
  startTime: json.startTime ? parseApiTime(json.startTime) : null,
});

/**
 * GET /api/v1/admin/todos?date=
 * 그날 오전·오후 업무와 업무마다 시작 시각·맡은 사람·완료 여부
 */
export const getTodos = ({ date }: GetTodosRequest): GetTodosResponse => {
  const dateKey = toApiDate(date);
  // 근무자 수는 서버가 세어 준다. 목업은 근무 시간표 목업의 오전·오후 칸에서 센다
  const { schedules, morning, afternoon } = getDailyAttendancesMock(dateKey);
  const countWorkers = (slots: typeof morning) =>
    new Set(
      schedules
        .filter(({ workScheduleId }) =>
          slots.some(({ workScheduleIds }) => workScheduleIds.includes(workScheduleId)),
        )
        .map(({ memberId }) => memberId),
    ).size;
  const completedTodoIds = getDailyTodosMock(dateKey)
    .filter(({ isCompleted }) => isCompleted)
    .map(({ todoId }) => todoId);
  const json = getAdminTodosMock(dateKey, completedTodoIds, {
    morningWorkerCount: countWorkers(morning),
    afternoonWorkerCount: countWorkers(afternoon),
  });

  return {
    ...json,
    date: parseApiDate(json.date),
    morningTodos: json.morningTodos.map(toAdminTodo),
    afternoonTodos: json.afternoonTodos.map(toAdminTodo),
  };
};

/**
 * POST /api/v1/admin/todos
 * body: { title, period }. 반복 업무를 추가한다
 */
export const createTodo = (request: CreateTodoRequest): CreateTodoResponse =>
  createTodoMock(request);

/**
 * PATCH /api/v1/admin/todos/{todoId}
 * body: { title?, period? }. 반복 업무의 이름·시간대를 바꾼다
 */
export const updateTodo = (request: UpdateTodoRequest): UpdateTodoResponse =>
  updateTodoMock(request);

/**
 * DELETE /api/v1/admin/todos/{todoId}
 * 반복 업무를 지운다
 */
export const deleteTodo = ({ todoId }: DeleteTodoRequest) => {
  deleteTodoMock(todoId);
};

/**
 * PUT /api/v1/admin/todos/{todoId}/assignment
 * body: { date, startTime, memberIds }. 그날 업무 하나의 시작 시각과 맡을 사람을 통째로 바꾼다
 */
export const assignTodo = ({
  todoId,
  date,
  startTime,
  memberIds,
}: AssignTodoRequest): AssignTodoResponse => {
  const json = assignTodoMock(todoId, {
    date: toApiDate(date),
    startTime: toApiTime(startTime),
    memberIds,
  });

  return { ...json, date: parseApiDate(json.date), startTime: parseApiTime(json.startTime) };
};

/**
 * GET /api/v1/admin/todos/{todoId}/candidates?date=&startTime=
 * 그 시각에 근무하는 근로학생과 지금까지 이 업무를 맡은 횟수
 */
export const getTodoCandidates = ({
  todoId,
  date,
  startTime,
}: GetTodoCandidatesRequest): GetTodoCandidatesResponse => {
  const json = getTodoCandidatesMock(todoId, toApiDate(date), toApiTime(startTime));

  return { ...json, date: parseApiDate(json.date), startTime: parseApiTime(json.startTime) };
};
