import { useState } from "react";
import { useLanguage } from "../LanguageContext";
import type { Priority, Task } from "../types";

export interface TaskFormValues {
  name: string;
  assignee: string;
  priority: Priority;
  due_date: string | null;
}

interface Props {
  task?: Task;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => Promise<void>;
}

export default function TaskFormModal({ task, onClose, onSubmit }: Props) {
  const { t } = useLanguage();
  const isEdit = Boolean(task);
  const [name, setName] = useState(task?.name ?? "");
  const [assignee, setAssignee] = useState(task?.assignee ?? "");
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "medium");
  const [dueDate, setDueDate] = useState(task?.due_date ?? "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !assignee.trim()) {
      setError(t("modal.validationError"));
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ name: name.trim(), assignee: assignee.trim(), priority, due_date: dueDate || null });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("modal.genericError"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{isEdit ? t("modal.editTitle") : t("modal.newTitle")}</h2>
        <form onSubmit={handleSubmit}>
          <label>
            {t("modal.taskName")}
            <input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          </label>
          <label>
            {t("modal.responsiblePerson")}
            <input value={assignee} onChange={(e) => setAssignee(e.target.value)} />
          </label>
          <label>
            {t("modal.priority")}
            <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              <option value="low">{t("priority.low")}</option>
              <option value="medium">{t("priority.medium")}</option>
              <option value="high">{t("priority.high")}</option>
            </select>
          </label>
          <label>
            {t("modal.dueDate")}
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={submitting}>
              {t("modal.cancel")}
            </button>
            <button type="submit" disabled={submitting}>
              {submitting
                ? isEdit
                  ? t("modal.saving")
                  : t("modal.adding")
                : isEdit
                  ? t("modal.saveChanges")
                  : t("modal.addTask")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
