import { useState } from "react";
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
}

export default function BoardColumn({ status, label, tasks, onDrop, onDelete, onEdit }: Props) {
  const [sortBy, setSortBy] = useState<SortKey>("none");
  const [dragOver, setDragOver] = useState(false);

  const columnTasks = tasks.filter((t) => t.status === status);
  const sortedTasks = sortTasks(columnTasks, sortBy);

  return (
    <div
      className={`board-column${dragOver ? " drag-over" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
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
          aria-label={`Sort ${label} tasks`}
        >
          <option value="none">Sort: Default</option>
          <option value="priority">Sort: Priority</option>
          <option value="assignee">Sort: Assignee</option>
        </select>
      </div>
      <div className="column-tasks">
        {sortedTasks.map((task) => (
          <TaskCard key={task.id} task={task} onDelete={onDelete} onEdit={onEdit} />
        ))}
      </div>
    </div>
  );
}
