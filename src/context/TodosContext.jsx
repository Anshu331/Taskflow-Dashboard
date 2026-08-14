import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as todosApi from '../api/todos';

const TodosContext = createContext(null);

export function TodosProvider({ children }) {
  const [todos, setTodos] = useState([]);
  const [listStatus, setListStatus] = useState('idle'); // idle | loading | error | success
  const [listError, setListError] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [pendingIds, setPendingIds] = useState(() => new Set());

  const nextLocalId = useRef(10001);
  const mountedRef = useRef(true);
  const isAddingRef = useRef(false);
  const todosRef = useRef(todos);
  const pendingRef = useRef(pendingIds);

  todosRef.current = todos;
  pendingRef.current = pendingIds;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const setPending = useCallback((id, pending) => {
    setPendingIds((prev) => {
      const next = new Set(prev);
      if (pending) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const loadTodos = useCallback(async () => {
    setListStatus('loading');
    setListError(null);

    try {
      const data = await todosApi.fetchTodos(10);
      if (!mountedRef.current) return;
      setTodos(Array.isArray(data) ? data : []);
      setListStatus('success');
    } catch (error) {
      if (!mountedRef.current) return;
      setListError(error.message || 'Failed to load tasks');
      setListStatus('error');
    }
  }, []);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const addTodo = useCallback(async (title) => {
    const trimmed = title.trim();
    if (!trimmed || isAddingRef.current) return null;

    isAddingRef.current = true;
    setIsAdding(true);
    try {
      const payload = {
        title: trimmed,
        completed: false,
        userId: 1,
      };
      const created = await todosApi.createTodo(payload);

      // JSONPlaceholder always returns id: 201 — use a unique local id
      // so repeated adds do not collide in React state.
      const localTodo = {
        userId: created?.userId ?? 1,
        id: nextLocalId.current++,
        title: created?.title ?? trimmed,
        completed: Boolean(created?.completed),
      };

      if (!mountedRef.current) return null;
      setTodos((prev) => [localTodo, ...prev]);
      return localTodo;
    } finally {
      isAddingRef.current = false;
      if (mountedRef.current) setIsAdding(false);
    }
  }, []);

  const toggleTodo = useCallback(async (id) => {
    const target = todosRef.current.find((t) => String(t.id) === String(id));
    if (!target || pendingRef.current.has(target.id)) return;

    const nextCompleted = !target.completed;
    setPending(target.id, true);

    setTodos((prev) =>
      prev.map((t) =>
        String(t.id) === String(id) ? { ...t, completed: nextCompleted } : t,
      ),
    );

    try {
      await todosApi.updateTodo(target.id, { completed: nextCompleted });
    } catch (error) {
      if (mountedRef.current) {
        setTodos((prev) =>
          prev.map((t) =>
            String(t.id) === String(id)
              ? { ...t, completed: target.completed }
              : t,
          ),
        );
      }
      throw error;
    } finally {
      if (mountedRef.current) setPending(target.id, false);
    }
  }, [setPending]);

  const removeTodo = useCallback(async (id) => {
    const target = todosRef.current.find((t) => String(t.id) === String(id));
    if (!target || pendingRef.current.has(target.id)) return false;

    const snapshot = todosRef.current;
    setPending(target.id, true);
    setTodos((prev) => prev.filter((t) => String(t.id) !== String(id)));

    try {
      await todosApi.deleteTodo(target.id);
      return true;
    } catch (error) {
      if (mountedRef.current) setTodos(snapshot);
      throw error;
    } finally {
      if (mountedRef.current) setPending(target.id, false);
    }
  }, [setPending]);

  const upsertTodo = useCallback((todo) => {
    setTodos((prev) => {
      const exists = prev.some((t) => t.id === todo.id);
      if (exists) {
        return prev.map((t) => (t.id === todo.id ? { ...t, ...todo } : t));
      }
      return [todo, ...prev];
    });
  }, []);

  const getTodoFromCache = useCallback(
    (id) => todos.find((t) => String(t.id) === String(id)) ?? null,
    [todos],
  );

  const completedCount = useMemo(
    () => todos.filter((t) => t.completed).length,
    [todos],
  );

  const value = useMemo(
    () => ({
      todos,
      listStatus,
      listError,
      isAdding,
      pendingIds,
      completedCount,
      loadTodos,
      addTodo,
      toggleTodo,
      removeTodo,
      upsertTodo,
      getTodoFromCache,
    }),
    [
      todos,
      listStatus,
      listError,
      isAdding,
      pendingIds,
      completedCount,
      loadTodos,
      addTodo,
      toggleTodo,
      removeTodo,
      upsertTodo,
      getTodoFromCache,
    ],
  );

  return (
    <TodosContext.Provider value={value}>{children}</TodosContext.Provider>
  );
}

export function useTodos() {
  const context = useContext(TodosContext);
  if (!context) {
    throw new Error('useTodos must be used within a TodosProvider');
  }
  return context;
}
