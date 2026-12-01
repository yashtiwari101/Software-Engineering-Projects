import { useState } from 'react';
import './App.css';

/* ================= TaskForm Component ================= */
function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();                 // stop page reload
    const trimmed = title.trim();

    if (trimmed === '') {
      setError('Task title cannot be empty.');
      return;
    }
    if (trimmed.length < 3) {
      setError('Task title must be at least 3 characters.');
      return;
    }

    onAdd(trimmed, priority);           // call parent callback via props
    setTitle('');
    setPriority('Medium');
    setError('');
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={title}
        placeholder="Enter a new task..."
        onChange={(e) => { setTitle(e.target.value); setError(''); }}
      />
      <select value={priority} onChange={(e) => setPriority(e.target.value)}>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>
      <button type="submit">Add Task</button>
      {error && <span className="error">{error}</span>}
    </form>
  );
}

/* ================= TaskItem Component ================= */
function TaskItem({ task, onToggle, onDelete, onSave }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  function handleSave() {
    const trimmed = draft.trim();
    if (trimmed === '') return;
    onSave(task.id, trimmed);
    setIsEditing(false);
  }

  function handleCancel() {
    setDraft(task.title);
    setIsEditing(false);
  }

  return (
    <li className={task.completed ? 'task-item done' : 'task-item'}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task.id)}
      />

      {isEditing ? (
        <>
          <input
            className="edit-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className="btn-save" onClick={handleSave}>Save</button>
          <button className="btn-cancel" onClick={handleCancel}>Cancel</button>
        </>
      ) : (
        <>
          <span className="title">{task.title}</span>
          <span className={'badge ' + task.priority.toLowerCase()}>
            {task.priority}
          </span>
          <button className="btn-edit" onClick={() => setIsEditing(true)}>Edit</button>
          <button className="btn-delete" onClick={() => onDelete(task.id)}>Delete</button>
        </>
      )}
    </li>
  );
}

/* ================= TaskList Component ================= */
function TaskList({ tasks, onToggle, onDelete, onSave }) {
  if (tasks.length === 0) {
    return <p className="empty">No tasks to show. Add a new task above!</p>;
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
          onSave={onSave}
        />
      ))}
    </ul>
  );
}

/* ================= App (root) Component ================= */
export default function App() {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Complete Practical 5C', priority: 'High', completed: false },
    { id: 2, title: 'Revise React hooks',     priority: 'Medium', completed: false },
    { id: 3, title: 'Submit journal',          priority: 'Low',    completed: true },
  ]);
  const [filter, setFilter] = useState('all');

  /* ---------- Add ---------- */
  function addTask(title, priority) {
    const newTask = { id: Date.now(), title, priority, completed: false };
    setTasks((prev) => [newTask, ...prev]);
  }

  /* ---------- Toggle complete ---------- */
  function toggleTask(id) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }

  /* ---------- Delete ---------- */
  function deleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  /* ---------- Edit ---------- */
  function editTask(id, newTitle) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, title: newTitle } : t))
    );
  }

  /* ---------- Derived values ---------- */
  const visibleTasks = tasks.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const remaining = tasks.filter((t) => !t.completed).length;

  return (
    <div className="app">
      <h1>Task Manager</h1>

      {/* Child receives the addTask callback as a prop */}
      <TaskForm onAdd={addTask} />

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

      {/* Child receives tasks + handler callbacks as props */}
      <TaskList
        tasks={visibleTasks}
        onToggle={toggleTask}
        onDelete={deleteTask}
        onSave={editTask}
      />
    </div>
  );
}