import { Link } from 'react-router-dom';
import { useTodos } from '../context/TodosContext';
import './Header.css';

export default function Header() {
  const { completedCount, todos } = useTodos();

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <Link to="/" className="app-header__brand">
          <span className="app-header__mark" aria-hidden="true" />
          <h1 className="app-header__title">TaskFlow Dashboard</h1>
        </Link>
        <p className="app-header__counter" aria-live="polite">
          <span className="app-header__counter-value">{completedCount}</span>
          <span className="app-header__counter-label">
            of {todos.length} completed
          </span>
        </p>
      </div>
    </header>
  );
}
