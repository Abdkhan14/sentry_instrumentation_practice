import { useState, useEffect } from "react";
import * as Sentry from "@sentry/react";
import "./App.css";

const API = "/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [error, setError] = useState(null);

  async function fetchTasks() {
    return Sentry.startSpan({ name: "fetchTasks", op: "http.client" }, async () => {
      try {
        const res = await fetch(API);
        if (!res.ok) throw new Error(`Failed to load tasks (${res.status})`);
        setTasks(await res.json());
      } catch (err) {
        Sentry.captureException(err);
        setError(err.message);
      }
    });
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  async function createTask(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    return Sentry.startSpan({ name: "createTask", op: "http.client" }, async () => {
      try {
        const res = await fetch(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: newTitle.trim(), description: newDesc.trim() }),
        });
        if (!res.ok) throw new Error(`Failed to create task (${res.status})`);
        setNewTitle("");
        setNewDesc("");
        await fetchTasks();
      } catch (err) {
        Sentry.captureException(err);
        setError(err.message);
      }
    });
  }

  async function toggleComplete(task) {
    return Sentry.startSpan({ name: "toggleComplete", op: "http.client" }, async () => {
      try {
        const res = await fetch(`${API}/${task.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ completed: task.completed ? 0 : 1 }),
        });
        if (!res.ok) throw new Error(`Failed to update task (${res.status})`);
        await fetchTasks();
      } catch (err) {
        Sentry.captureException(err);
        setError(err.message);
      }
    });
  }

  function startEdit(task) {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDesc(task.description || "");
  }

  async function saveEdit(e) {
    e.preventDefault();
    if (!editTitle.trim()) return;
    return Sentry.startSpan({ name: "saveEdit", op: "http.client" }, async () => {
      try {
        const res = await fetch(`${API}/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: editTitle.trim(), description: editDesc.trim() }),
        });
        if (!res.ok) throw new Error(`Failed to save task (${res.status})`);
        setEditingId(null);
        await fetchTasks();
      } catch (err) {
        Sentry.captureException(err);
        setError(err.message);
      }
    });
  }

  async function deleteTask(id) {
    return Sentry.startSpan({ name: "deleteTask", op: "http.client" }, async () => {
      try {
        const res = await fetch(`${API}/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error(`Failed to delete task (${res.status})`);
        await fetchTasks();
      } catch (err) {
        Sentry.captureException(err);
        setError(err.message);
      }
    });
  }

  function throwTestError() {
    try {
      throw new Error("Test error: something went wrong in the Task Manager!");
    } catch (err) {
      Sentry.captureException(err);
      setError(`Fake error sent to Sentry: "${err.message}"`);
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-row">
          <div>
            <h1>Task Manager</h1>
            <p className="subtitle">Sentry Instrumentation Practice</p>
          </div>
          <button className="btn btn-danger" onClick={throwTestError}>
            Throw Test Error
          </button>
        </div>
      </header>

      {error && (
        <div className="error-banner" onClick={() => setError(null)}>
          {error} <span className="dismiss">✕</span>
        </div>
      )}

      <section className="add-task-section">
        <h2>New Task</h2>
        <form className="task-form" onSubmit={createTask}>
          <input
            className="input"
            type="text"
            placeholder="Task title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            required
          />
          <input
            className="input"
            type="text"
            placeholder="Description (optional)"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">
            Add Task
          </button>
        </form>
      </section>

      <section className="task-list-section">
        <h2>Tasks ({tasks.length})</h2>
        {tasks.length === 0 && <p className="empty-state">No tasks yet. Add one above!</p>}
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id} className={`task-item ${task.completed ? "completed" : ""}`}>
              {editingId === task.id ? (
                <form className="edit-form" onSubmit={saveEdit}>
                  <input
                    className="input"
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    required
                    autoFocus
                  />
                  <input
                    className="input"
                    type="text"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    placeholder="Description (optional)"
                  />
                  <div className="edit-actions">
                    <button className="btn btn-primary" type="submit">Save</button>
                    <button className="btn btn-secondary" type="button" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="task-content">
                  <div className="task-main">
                    <input
                      type="checkbox"
                      checked={Boolean(task.completed)}
                      onChange={() => toggleComplete(task)}
                      className="task-checkbox"
                    />
                    <div className="task-text">
                      <span className="task-title">{task.title}</span>
                      {task.description && (
                        <span className="task-desc">{task.description}</span>
                      )}
                    </div>
                  </div>
                  <div className="task-actions">
                    <button className="btn btn-secondary" onClick={() => startEdit(task)}>
                      Edit
                    </button>
                    <button className="btn btn-danger" onClick={() => deleteTask(task.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default Sentry.withProfiler(App);
