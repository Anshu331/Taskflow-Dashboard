import { useNavigate } from 'react-router-dom';
import { useTodos } from '../context/TodosContext';
import './TaskItem.css';

export default function TaskItem({ todo }) {
  const navigate = useNavigate();
  const { toggleTodo, removeTodo, pendingIds } = useTodos();
  const isPending = pendingIds.has(todo.id);

  function handleOpen(event) {
    if (event.target.closest('[data-stop-nav]')) return;
    navigate(`/tasks/${todo.id}`);
  }

  function handleKeyDown(event) {
    if (event.target.closest('[data-stop-nav]')) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      navigate(`/tasks/${todo.id}`);
    }
  }

  async function handleToggle(event) {
    event.stopPropagation();
    try {
      await toggleTodo(todo.id);
    } catch {
      // Optimistic rollback already handled in context
    }
  }

  async function handleDelete(event) {
    event.stopPropagation();
    try {
      await removeTodo(todo.id);
    } catch {
      // Snapshot restore already handled in context
    }
  }

  return (
    <li
      className={`task-item ${todo.completed ? 'task-item--completed' : ''} ${
        isPending ? 'task-item--pending' : ''
      }`}
    >
      <div
        className="task-item__main"
        role="button"
        tabIndex={0}
        onClick={handleOpen}
        onKeyDown={handleKeyDown}
        aria-label={`View details for ${todo.title}`}
      >
        <label className="task-item__check" data-stop-nav onClick={(e) => e.stopPropagation()}>
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={handleToggle}
            disabled={isPending}
            aria-label={`Mark "${todo.title}" as ${
              todo.completed ? 'incomplete' : 'complete'
            }`}
          />
        </label>

        <span className="task-item__title">{todo.title}</span>

        <button
          type="button"
          className="btn btn--ghost btn--danger-text"
          data-stop-nav
          onClick={handleDelete}
          disabled={isPending}
          aria-label={`Delete ${todo.title}`}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
