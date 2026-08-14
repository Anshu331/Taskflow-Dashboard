import './StatusState.css';

export function LoadingState({ message = 'Loading tasks…' }) {
  return (
    <div className="status-state" role="status" aria-live="polite">
      <div className="status-state__spinner" aria-hidden="true" />
      <p className="status-state__text">{message}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="status-state status-state--error" role="alert">
      <p className="status-state__title">Something went wrong</p>
      <p className="status-state__text">{message || 'Unable to load data.'}</p>
      {onRetry && (
        <button type="button" className="btn btn--primary" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ message = 'No tasks yet. Add your first task above.' }) {
  return (
    <div className="status-state" role="status">
      <p className="status-state__title">All clear</p>
      <p className="status-state__text">{message}</p>
    </div>
  );
}
