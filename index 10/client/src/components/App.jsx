import { useState } from 'react';
import AuthPage from './components/AuthPage';
import TaskBoard from './components/TaskBoard';
import './App.css';

export default function App() {
  // Restore the logged-in user from localStorage on refresh
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  return user
    ? <TaskBoard user={user} onLogout={handleLogout} />
    : <AuthPage onLogin={setUser} />;
}