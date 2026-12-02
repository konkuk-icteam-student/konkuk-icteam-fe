import type { DailyTodo } from '@/app/(student)/_apis/todos';
import SectionLayout from '../SectionLayout';
import TodoItem from './TodoItem';

type TodoSectionProps = {
  todos: DailyTodo[];
  myUserId: number;
  // 오늘, 그 시간대에 내 근무가 있어야 체크할 수 있다
  isCheckable: boolean;
  onToggleTodo: (todo: DailyTodo) => void;
};

export default function TodoSection({
  todos,
  myUserId,
  isCheckable,
  onToggleTodo,
}: TodoSectionProps) {
  return (
    <SectionLayout title='업무 사항'>
      <ul>
        {todos.map((todo) => (
          <TodoItem
            key={todo.todoId}
            todo={todo}
            myUserId={myUserId}
            isDisabled={!isCheckable}
            onToggle={onToggleTodo}
          />
        ))}
      </ul>
    </SectionLayout>
  );
}
