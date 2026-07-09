import { useState } from "react";
import { useLanguage } from "../LanguageContext";
import type { Status, Task } from "../types";
import TaskCard from "./TaskCard";

type SortKey = "none" | "priority" | "assignee";

const PRIORITY_ORDER: Record<Task["priority"], number> = { high: 0, medium: 1, low: 2 };

function sortTasks(tasks: Task[], sortBy: SortKey): Task[] {
  if (sortBy === "none") return tasks;
  const sorted = [...tasks];
  if (sortBy === "priority") {
    sorted.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
  } else {
    sorted.sort((a, b) => a.assignee.localeCompare(b.assignee));
  }
  return sorted;
}

interface Props {
  status: Status;
  label: string;
  tasks: Task[];
  onDrop: (taskId: number) => void;
  onDelete: (id: number) => void;
  onEdit: (task: Task) => void;
  onStatusChange: (id: number, status: Status) => void;
  isTouchDragOver: boolean;
  onTouchDragHover: (status: Status | null) => void;
}

export default function BoardColumn({
  status,
  label,
  tasks,
  onDrop,
  onDelete,
  onEdit,
  onStatusChange,
  isTouchDragOver,
  onTouchDragHover,
}: Props) {
  const { t } = useLanguage();
  const [sortBy, setSortBy] = useState<SortKey>("none");
  const [mouseDragOver, setMouseDragOver] = useState(false);

  const columnTasks = tasks.filter((t) => t.status === status);
  const sortedTasks = sortTasks(columnTasks, sortBy);

  return (
    <div
      className={`board-column${mouseDragOver || isTouchDragOver ? " drag-over" : ""}`}
      data-column-status={status}
      onDragOver={(e) => {
        e.preventDefault();
        setMouseDragOver(true);
      }}
      onDragLeave={() => setMouseDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setMouseDragOver(false);
        onDrop(Number(e.dataTransfer.getData("text/plain")));
      }}
    >
      <div className="board-column-header">
        <h2>
          {label} <span className="column-count">{columnTasks.length}</span>
        </h2>
        <select
          className="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortKey)}
          aria-label={`${t("sortAriaPrefix")} ${label}`}
        >
          <option value="none">{t("sort.default")}</option>
          <option value="priority">{t("sort.priority")}</option>
          <option value="assignee">{t("sort.assignee")}</option>
        </select>
      </div>
      <div className="column-tasks">
        {sortedTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onDelete={onDelete}
            onEdit={onEdit}
            onStatusChange={onStatusChange}
            onTouchDragHover={onTouchDragHover}
          />
        ))}
      </div>
    </div>
  );
}
