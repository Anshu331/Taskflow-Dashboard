import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { TodosProvider } from './context/TodosContext';
import Dashboard from './pages/Dashboard';
import TaskDetails from './pages/TaskDetails';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <TodosProvider>
        <div className="app-shell">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tasks/:id" element={<TaskDetails />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </TodosProvider>
    </BrowserRouter>
  );
}
