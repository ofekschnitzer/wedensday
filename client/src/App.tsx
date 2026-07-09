import { useEffect, useState } from "react";
import "./App.css";
import { createTask, deleteTask, fetchTasks, updateTask } from "./api";
import BoardColumn from "./components/BoardColumn";
import BoardTitle from "./components/BoardTitle";
import TaskFormModal from "./components/TaskFormModal";
import type { Status, Task } from "./types";

const COLUMNS: { value: Status; label: string }[] = [
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "done", label: "Done" },
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    fetchTasks()
      .then(setTasks)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(values: { name: string; assignee: string; priority: Task["priority"] }) {
    const task = await createTask({ ...values, status: "todo" });
    setTasks((prev) => [task, ...prev]);
  }

  async function handleEditSubmit(values: { name: string; assignee: string; priority: Task["priority"] }) {
    if (!editingTask) return;
    const updated = await updateTask(editingTask.id, values);
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  async function handleStatusChange(id: number, status: Status) {
    const updated = await updateTask(id, { status });
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }

  async function handleDelete(id: number) {
    try {
      await deleteTask(id);
    } catch {
      // task may already be gone server-side; remove it locally regardless
    }
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div className="app">
      <header className="app-header">
        <BoardTitle />
        <button className="add-task-button" onClick={() => setShowModal(true)}>
          + New Task
        </button>
      </header>

      {loading && <p className="status-message">Loading tasks…</p>}
      {error && <p className="status-message error">{error}</p>}

      {!loading && !error && (
        <div className="board">
          {COLUMNS.map((col) => (
            <BoardColumn
              key={col.value}
              status={col.value}
              label={col.label}
              tasks={tasks}
              onDrop={(id) => handleStatusChange(id, col.value)}
              onDelete={handleDelete}
              onEdit={setEditingTask}
            />
          ))}
        </div>
      )}

      {showModal && <TaskFormModal onClose={() => setShowModal(false)} onSubmit={handleCreate} />}
      {editingTask && (
        <TaskFormModal task={editingTask} onClose={() => setEditingTask(null)} onSubmit={handleEditSubmit} />
      )}
    </div>
  );
}
