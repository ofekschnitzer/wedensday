import type { Task } from "../types";

interface Props {
  task: Task;
  onDelete: (id: number) => void;
  onEdit: (task: Task) => void;
}

export default function TaskCard({ task, onDelete, onEdit }: Props) {
  return (
    <div
      className="task-card"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", String(task.id));
        e.dataTransfer.effectAllowed = "move";
      }}
      onDoubleClick={() => onEdit(task)}
    >
      <div className="task-card-header">
        <span className={`priority-badge priority-${task.priority}`}>{task.priority}</span>
        <button className="task-delete" onClick={() => onDelete(task.id)} aria-label="Delete task">
          ×
        </button>
      </div>
      <h3 className="task-name">{task.name}</h3>
      <p className="task-assignee">{task.assignee}</p>
    </div>
  );
}
