import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchTodoById } from '../api/todos';
import Header from '../components/Header';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/StatusState';
import { useTodos } from '../context/TodosContext';
import './TaskDetails.css';

export default function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getTodoFromCache, removeTodo, upsertTodo, pendingIds } = useTodos();

  const cached = getTodoFromCache(id);
  const [todo, setTodo] = useState(cached);
  const [status, setStatus] = useState(cached ? 'success' : 'loading');
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);

  const isPending = todo ? pendingIds.has(todo.id) : false;

  // Load once per route id. Do not re-run when the todos list changes —
  // optimistic delete would otherwise miss cache and re-fetch/re-insert the task.
  useEffect(() => {
    let cancelled = false;

    async function load() {
      const fromCache = getTodoFromCache(id);
      if (fromCache) {
        setTodo(fromCache);
        setStatus('success');
        setError(null);
        return;
      }

      setStatus('loading');
      setError(null);

      try {
        const data = await fetchTodoById(id);
        if (cancelled) return;
        setTodo(data);
        upsertTodo(data);
        setStatus('success');
      } catch (err) {
        if (cancelled) return;
        setError(err.message || 'Failed to load task');
        setStatus('error');
      }
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally only re-fetch on id change
  }, [id]);

  // Keep displayed fields in sync with shared list (e.g. toggle elsewhere)
  useEffect(() => {
    const latest = getTodoFromCache(id);
    if (latest) {
      setTodo(latest);
    }
  }, [id, getTodoFromCache]);

  async function handleDelete() {
    if (!todo || isPending) return;
    setActionError(null);
    try {
      await removeTodo(todo.id);
      navigate('/', { replace: true });
    } catch (err) {
      setActionError(err.message || 'Failed to delete task');
    }
  }

  function handleRetry() {
    setStatus('loading');
    setError(null);
    fetchTodoById(id)
      .then((data) => {
        setTodo(data);
        upsertTodo(data);
        setStatus('success');
      })
      .catch((err) => {
        setError(err.message || 'Failed to load task');
        setStatus('error');
      });
  }

  return (
    <div className="page">
      <Header />
      <main className="page__main">
        <section className="task-details" aria-labelledby="task-details-heading">
          <div className="task-details__toolbar">
            <Link to="/" className="btn btn--ghost">
              ← Back
            </Link>
          </div>

          {status === 'loading' && <LoadingState message="Loading task…" />}

          {status === 'error' && (
            <ErrorState message={error} onRetry={handleRetry} />
          )}

          {status === 'success' && !todo && (
            <EmptyState message="This task could not be found." />
          )}

          {status === 'success' && todo && (
            <article className="task-details__card">
              <header className="task-details__header">
                <p className="task-details__eyebrow">Task details</p>
                <h2 id="task-details-heading" className="task-details__title">
                  {todo.title}
                </h2>
              </header>

              <dl className="task-details__meta">
                <div className="task-details__meta-row">
                  <dt>Task ID</dt>
                  <dd>{todo.id}</dd>
                </div>
                <div className="task-details__meta-row">
                  <dt>User ID</dt>
                  <dd>{todo.userId}</dd>
                </div>
                <div className="task-details__meta-row">
                  <dt>Status</dt>
                  <dd>
                    <span
                      className={`task-details__badge ${
                        todo.completed
                          ? 'task-details__badge--done'
                          : 'task-details__badge--open'
                      }`}
                    >
                      {todo.completed ? 'Completed' : 'Pending'}
                    </span>
                  </dd>
                </div>
              </dl>

              <div className="task-details__description">
                <h3>Description</h3>
                <p>
                  No description provided for this task. This is a placeholder
                  detail view powered by JSONPlaceholder.
                </p>
              </div>

              {actionError && (
                <p className="task-details__error" role="alert">
                  {actionError}
                </p>
              )}

              <div className="task-details__actions">
                <Link to="/" className="btn btn--secondary">
                  Back
                </Link>
                <button
                  type="button"
                  className="btn btn--danger"
                  onClick={handleDelete}
                  disabled={isPending}
                >
                  {isPending ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </article>
          )}
        </section>
      </main>
    </div>
  );
}
