import { useEffect, useState } from "react";
import "./App.css";
import { createTask, deleteTask, fetchTasks, updateTask } from "./api";
import BoardColumn from "./components/BoardColumn";
import BoardTitle from "./components/BoardTitle";
import LanguageSwitcher from "./components/LanguageSwitcher";
import TaskFormModal from "./components/TaskFormModal";
import { useLanguage } from "./LanguageContext";
import type { TranslationKey } from "./i18n";
import type { Status, Task } from "./types";

const COLUMNS: { value: Status; labelKey: TranslationKey }[] = [
  { value: "todo", labelKey: "column.todo" },
  { value: "in_progress", labelKey: "column.in_progress" },
  { value: "done", labelKey: "column.done" },
];

export default function App() {
  const { t } = useLanguage();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [touchHoverStatus, setTouchHoverStatus] = useState<Status | null>(null);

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
          {t("newTaskButton")}
        </button>
      </header>

      {loading && <p className="status-message">{t("loading")}</p>}
      {error && <p className="status-message error">{error}</p>}

      {!loading && !error && (
        <div className="board">
          {COLUMNS.map((col) => (
            <BoardColumn
              key={col.value}
              status={col.value}
              label={t(col.labelKey)}
              tasks={tasks}
              onDrop={(id) => handleStatusChange(id, col.value)}
              onDelete={handleDelete}
              onEdit={setEditingTask}
              onStatusChange={handleStatusChange}
              isTouchDragOver={touchHoverStatus === col.value}
              onTouchDragHover={setTouchHoverStatus}
            />
          ))}
        </div>
      )}

      {showModal && <TaskFormModal onClose={() => setShowModal(false)} onSubmit={handleCreate} />}
      {editingTask && (
        <TaskFormModal task={editingTask} onClose={() => setEditingTask(null)} onSubmit={handleEditSubmit} />
      )}

      <LanguageSwitcher />
    </div>
  );
}
