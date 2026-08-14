import TaskItem from './TaskItem';
import './TaskList.css';

export default function TaskList({ todos }) {
  return (
    <ul className="task-list" aria-label="Task list">
      {todos.map((todo) => (
        <TaskItem key={todo.id} todo={todo} />
      ))}
    </ul>
  );
}
