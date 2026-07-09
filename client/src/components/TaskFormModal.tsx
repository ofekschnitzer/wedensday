import { useState } from "react";
import type { Priority, Task } from "../types";

export interface TaskFormValues {
  name: string;
  assignee: string;
  priority: Priority;
}

interface Props {
  task?: Task;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => Promise<void>;
}

export default function TaskFormModal({ task, onClose, onSubmit }: Props) {
  const isEdit = Boolean(task);
  const [name, setName] = useState(task?.name ?? "");
  const [assignee, setAssignee] = useState(task?.assignee ?? "");
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "medium");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !assignee.trim()) {
      setError("Name and responsible person are required");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ name: name.trim(), assignee: assignee.trim(), priority });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save task");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{isEdit ? "Edit Task" : "New Task"}</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Task name
            <input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          </label>
          <label>
            Responsible person
            <input value={assignee} onChange={(e) => setAssignee(e.target.value)} />
          </label>
          <label>
            Priority
            <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" disabled={submitting}>
              {submitting ? (isEdit ? "Saving…" : "Adding…") : isEdit ? "Save Changes" : "Add Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
