import Header from '../components/Header';
import AddTaskForm from '../components/AddTaskForm';
import TaskList from '../components/TaskList';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/StatusState';
import { useTodos } from '../context/TodosContext';
import './Dashboard.css';

export default function Dashboard() {
  const { todos, listStatus, listError, loadTodos } = useTodos();

  return (
    <div className="page">
      <Header />
      <main className="page__main">
        <section className="dashboard" aria-labelledby="dashboard-heading">
          <div className="dashboard__intro">
            <h2 id="dashboard-heading" className="dashboard__heading">
              Your tasks
            </h2>
            <p className="dashboard__subtitle">
              Create, complete, and manage your daily workflow.
            </p>
          </div>

          <AddTaskForm />

          <div className="dashboard__list-region">
            {listStatus === 'loading' && <LoadingState />}

            {listStatus === 'error' && (
              <ErrorState message={listError} onRetry={loadTodos} />
            )}

            {listStatus === 'success' && todos.length === 0 && <EmptyState />}

            {listStatus === 'success' && todos.length > 0 && (
              <TaskList todos={todos} />
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
