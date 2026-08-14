import { useState } from 'react';
import { useTodos } from '../context/TodosContext';
import './AddTaskForm.css';

export default function AddTaskForm() {
  const { addTodo, isAdding } = useTodos();
  const [title, setTitle] = useState('');
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim() || isAdding) return;

    setError(null);
    try {
      await addTodo(title);
      setTitle('');
    } catch (err) {
      setError(err.message || 'Could not add task. Please try again.');
    }
  }

  return (
    <form className="add-task" onSubmit={handleSubmit} noValidate>
      <label className="visually-hidden" htmlFor="new-task-title">
        New task title
      </label>
      <div className="add-task__row">
        <input
          id="new-task-title"
          className="add-task__input"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          disabled={isAdding}
          maxLength={200}
          autoComplete="off"
        />
        <button
          type="submit"
          className="btn btn--primary"
          disabled={isAdding || !title.trim()}
        >
          {isAdding ? 'Adding…' : 'Add Task'}
        </button>
      </div>
      {error && (
        <p className="add-task__error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
