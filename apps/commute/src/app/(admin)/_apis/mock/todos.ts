import {
  parseApiTime,
  toApiTime,
  type ApiJson,
  type TimeString,
} from '@/app/(student)/_apis/common';
import { WORKERS_MOCK } from './workers';
import { getDaySlotsMock } from './workSchedules';
import type {
  AdminTodo,
  AssignTodoResponse,
  CreateTodoRequest,
  GetTodoCandidatesResponse,
  GetTodosResponse,
  Todo,
  UpdateTodoRequest,
} from '../todos';

// 그날 업무 하나를 맡은 근로학생과 업무 시작 시각 (HH:mm). 근로학생 업무 목업도 이 지정을 읽는다
export type TodoAssignment = {
  todoId: number;
  start: TimeString;
  userIds: number[];
};

// 날마다 반복하는 업무. 추가한 업무는 여기에 붙는다
const TODOS: Todo[] = [
  { todoId: 1, period: 'MORNING', title: '사무실 오픈 및 PC 전원 켜기' },
  { todoId: 2, period: 'MORNING', title: '문의 메일·전화 응대' },
  { todoId: 3, period: 'MORNING', title: '프린터·복합기 점검' },
  { todoId: 4, period: 'MORNING', title: '강의실 기자재 점검' },
  { todoId: 5, period: 'MORNING', title: '택배·우편물 정리' },
  { todoId: 6, period: 'AFTERNOON', title: '장비 대여·반납 처리' },
  { todoId: 7, period: 'AFTERNOON', title: '회의실 예약 확인 및 세팅' },
  { todoId: 8, period: 'AFTERNOON', title: '비품 재고 확인' },
  { todoId: 9, period: 'AFTERNOON', title: '분실물 보관함 정리' },
  { todoId: 10, period: 'AFTERNOON', title: '퇴근 전 소등 및 문단속' },
];

// 날짜(YYYY-MM-DD)별 업무 지정
const ASSIGNMENTS_BY_DATE: Record<string, TodoAssignment[]> = {};

export const getTodosMock = () => [...TODOS];

export const createTodoMock = ({ title, period }: CreateTodoRequest): Todo => {
  const todo = { todoId: Math.max(0, ...TODOS.map(({ todoId }) => todoId)) + 1, title, period };
  TODOS.push(todo);

  return todo;
};

export const updateTodoMock = ({ todoId, ...changes }: UpdateTodoRequest): Todo => {
  const index = TODOS.findIndex((todo) => todo.todoId === todoId);
  const current = TODOS[index];
  if (!current) throw new Error('업무사항을 찾을 수 없습니다.');

  const updated = { ...current, ...changes };
  TODOS[index] = updated;

  return updated;
};

export const deleteTodoMock = (todoId: number) => {
  const index = TODOS.findIndex((todo) => todo.todoId === todoId);
  if (index >= 0) TODOS.splice(index, 1);

  Object.entries(ASSIGNMENTS_BY_DATE).forEach(([dateKey, assignments]) => {
    ASSIGNMENTS_BY_DATE[dateKey] = assignments.filter((assignment) => assignment.todoId !== todoId);
  });
};

export const getTodoAssignmentsMock = (dateKey: string) => ASSIGNMENTS_BY_DATE[dateKey] ?? [];

const toAssignees = (userIds: number[]) =>
  WORKERS_MOCK.filter(({ userId }) => userIds.includes(userId)).map(({ userId, name }) => ({
    memberId: userId,
    name,
  }));

/**
 * GET /api/v1/admin/todos?date= 목업. 근무자 수와 완료한 업무는 다른 목업에서 받아 씁니다.
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @param completedTodoIds 그날 근로학생이 완료한 업무 id
 * @param workerCounts 오전·오후 근무자 수
 * @returns 업무 지정 현황 JSON
 * @example getAdminTodosMock('2026-11-06', [1], { morningWorkerCount: 2, afternoonWorkerCount: 5 });
 */
export const getAdminTodosMock = (
  dateKey: string,
  completedTodoIds: number[],
  workerCounts: Pick<GetTodosResponse, 'morningWorkerCount' | 'afternoonWorkerCount'>,
): ApiJson<GetTodosResponse> => {
  const assignments = getTodoAssignmentsMock(dateKey);
  const toAdminTodo = (todo: Todo): ApiJson<AdminTodo> => {
    const assignment = assignments.find(({ todoId }) => todoId === todo.todoId);

    return {
      ...todo,
      startTime: assignment ? toApiTime(assignment.start) : null,
      assignees: toAssignees(assignment?.userIds ?? []),
      isCompleted: completedTodoIds.includes(todo.todoId),
    };
  };

  return {
    date: dateKey,
    ...workerCounts,
    morningTodos: TODOS.filter(({ period }) => period === 'MORNING').map(toAdminTodo),
    afternoonTodos: TODOS.filter(({ period }) => period === 'AFTERNOON').map(toAdminTodo),
  };
};

/**
 * PUT /api/v1/admin/todos/{todoId}/assignment 목업. 시작 시각만 정하고 아무도 맡기지 않은 업무도 시작 시각을 기억해 둔다
 * @param todoId 업무 id
 * @param body 요청 JSON
 * @param body.date 날짜 (YYYY-MM-DD)
 * @param body.startTime 시작 시각 (HH:mm:ss)
 * @param body.memberIds 맡길 근로학생 id
 * @returns 저장한 지정 JSON
 * @example assignTodoMock(8, { date: '2026-11-06', startTime: '14:00:00', memberIds: [6, 5] });
 */
export const assignTodoMock = (
  todoId: number,
  { date, startTime, memberIds }: { date: string; startTime: string; memberIds: number[] },
): ApiJson<AssignTodoResponse> => {
  if (!TODOS.some((todo) => todo.todoId === todoId)) {
    throw new Error('업무사항을 찾을 수 없습니다.');
  }

  ASSIGNMENTS_BY_DATE[date] = [
    ...getTodoAssignmentsMock(date).filter((assignment) => assignment.todoId !== todoId),
    { todoId, start: parseApiTime(startTime), userIds: memberIds },
  ];

  return { todoId, date, startTime, assignees: toAssignees(memberIds) };
};

/**
 * 근로학생마다 업무를 지금까지 몇 번 했는지 목업으로 셉니다. 업무·사람마다 정해진 지난 횟수에,
 * 오늘 전 날짜에 저장한 지정 횟수를 더합니다.
 * @param todoId 업무 id
 * @param todayKey 오늘 (YYYY-MM-DD). 이날부터의 지정은 아직 하지 않은 것으로 본다
 * @returns 사람별 횟수 (0번인 사람은 뺌)
 * @example getTodoAssigneeCountsMock(6, '2026-10-27'); // [{ userId: 2, count: 3 }, ...]
 */
export const getTodoAssigneeCountsMock = (todoId: number, todayKey: string) =>
  WORKERS_MOCK.map(({ userId }) => {
    const baseCount = (todoId * 7 + userId * 3) % 6;
    const savedCount = Object.entries(ASSIGNMENTS_BY_DATE).filter(
      ([dateKey, assignments]) =>
        dateKey < todayKey &&
        assignments.some(
          (assignment) => assignment.todoId === todoId && assignment.userIds.includes(userId),
        ),
    ).length;

    return { userId, count: baseCount + savedCount };
  }).filter(({ count }) => count > 0);

/**
 * GET /api/v1/admin/todos/{todoId}/candidates?date=&startTime= 목업. 그 칸에 근무하는 사람이 후보입니다.
 * @param todoId 업무 id
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @param startTime 시작 시각 (HH:mm:ss)
 * @returns 근무자 후보 JSON
 * @example getTodoCandidatesMock(8, '2026-11-06', '14:00:00').candidates[0]; // { memberId: 6, name: '이서준', assignedCount: 5, isAssigned: true }
 */
export const getTodoCandidatesMock = (
  todoId: number,
  dateKey: string,
  startTime: string,
): ApiJson<GetTodoCandidatesResponse> => {
  const start = parseApiTime(startTime);
  const counts = getTodoAssigneeCountsMock(todoId, dateKey);
  const assignment = getTodoAssignmentsMock(dateKey).find(
    (dayAssignment) => dayAssignment.todoId === todoId && dayAssignment.start === start,
  );
  const users = getDaySlotsMock(dateKey).find((slot) => slot.start === start)?.users ?? [];

  return {
    todoId,
    date: dateKey,
    startTime,
    candidates: users.map(({ userId, userName }) => ({
      memberId: userId,
      name: userName,
      assignedCount: counts.find((count) => count.userId === userId)?.count ?? 0,
      isAssigned: assignment?.userIds.includes(userId) ?? false,
    })),
  };
};
