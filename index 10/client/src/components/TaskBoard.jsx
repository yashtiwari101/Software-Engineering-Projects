import { useState, useEffect } from 'react';
import { apiFetch } from '../api';

export default function TaskBoard({ user, onLogout }) {
  const [tasks, setTasks]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [title, setTitle]       = useState('');
  const [priority, setPriority] = useState('Medium');
  const [filter, setFilter]     = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft]       = useState('');

  /* ---------- Load tasks on mount ---------- */
  useEffect(() => { loadTasks(); }, []);

  async function loadTasks() {
    try {
      setLoading(true);
      const result = await apiFetch('/tasks');
      setTasks(result.data);
    } catch (err) {
      if (err.status === 401) return onLogout();
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  /* ---------- Create ---------- */
  async function addTask(e) {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    try {
      const result = await apiFetch('/tasks', {
        method: 'POST',
        body: JSON.stringify({ title: title.trim(), priority })
      });
      setTasks((prev) => [result.data, ...prev]);
      setTitle('');
      setPriority('Medium');
      setError('');
    } catch (err) {
      if (err.status === 401) return onLogout();
      setError(err.message);
    }
  }

  /* ---------- Toggle complete ---------- */
  async function toggleTask(id) {
    const task = tasks.find((t) => t._id === id);
    try {
      const result = await apiFetch('/tasks/' + id, {
        method: 'PUT',
        body: JSON.stringify({ completed: !task.completed })
      });
      setTasks((prev) => prev.map((t) => (t._id === id ? result.data : t)));
    } catch (err) {
      if (err.status === 401) return onLogout();
      setError(err.message);
    }
  }

  /* ---------- Delete ---------- */
  async function deleteTask(id) {
    try {
      await apiFetch('/tasks/' + id, { method: 'DELETE' });
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      if (err.status === 401) return onLogout();
      setError(err.message);
    }
  }

  /* ---------- Edit ---------- */
  async function saveEdit(id) {
    if (draft.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    try {
      const result = await apiFetch('/tasks/' + id, {
        method: 'PUT',
        body: JSON.stringify({ title: draft.trim() })
      });
      setTasks((prev) => prev.map((t) => (t._id === id ? result.data : t)));
      setEditingId(null);
      setDraft('');
      setError('');
    } catch (err) {
      if (err.status === 401) return onLogout();
      setError(err.message);
    }
  }

  /* ---------- Derived values ---------- */
  const visibleTasks = tasks.filter((t) => {
    if (filter === 'active')    return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const remaining = tasks.filter((t) => !t.completed).length;

  return (
    <div className="app">
      <header className="topbar">
        <h1>Task Manager</h1>
        <div className="user-box">
          <span>Hi, {user.name}</span>
          <button className="btn-logout" onClick={onLogout}>Logout</button>
        </div>
      </header>

      <form className="task-form" onSubmit={addTask}>
        <input
          type="text"
          placeholder="Enter a new task..."
          value={title}
          onChange={(e) => { setTitle(e.target.value); setError(''); }}
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <button type="submit">Add Task</button>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="filters">
        {['all', 'active', 'completed'].map((f) => (
          <button
            key={f}
            className={filter === f ? 'active' : ''}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
        <span className="counter">{remaining} task(s) remaining</span>
      </div>

      {loading ? (
        <p className="status">⏳ Loading tasks…</p>
      ) : visibleTasks.length === 0 ? (
        <p className="status">No tasks to show. Add a new task above!</p>
      ) : (
        <ul className="task-list">
          {visibleTasks.map((task) => (
            <li key={task._id} className={task.completed ? 'task-item done' : 'task-item'}>
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(task._id)}
              />

              {editingId === task._id ? (
                <>
                  <input
                    className="edit-input"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <button className="btn-save" onClick={() => saveEdit(task._id)}>Save</button>
                  <button className="btn-cancel" onClick={() => setEditingId(null)}>Cancel</button>
                </>
              ) : (
                <>
                  <span className="title">{task.title}</span>
                  <span className={'badge ' + task.priority.toLowerCase()}>
                    {task.priority}
                  </span>
                  <button
                    className="btn-edit"
                    onClick={() => { setEditingId(task._id); setDraft(task.title); }}
                  >
                    Edit
                  </button>
                  <button className="btn-delete" onClick={() => deleteTask(task._id)}>
                    Delete
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}