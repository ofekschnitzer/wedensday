import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../LanguageContext";
import type { Status, Task } from "../types";

const LONG_PRESS_MS = 350;
const MOVE_CANCEL_THRESHOLD = 10;

function todayString(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

interface Props {
  task: Task;
  onDelete: (id: number) => void;
  onEdit: (task: Task) => void;
  onStatusChange: (id: number, status: Status) => void;
  onTouchDragHover: (status: Status | null) => void;
}

export default function TaskCard({ task, onDelete, onEdit, onStatusChange, onTouchDragHover }: Props) {
  const { t } = useLanguage();
  const cardRef = useRef<HTMLDivElement>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const isOverdue = Boolean(task.due_date && task.due_date < todayString());

  const taskIdRef = useRef(task.id);
  taskIdRef.current = task.id;
  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;
  const onTouchDragHoverRef = useRef(onTouchDragHover);
  onTouchDragHoverRef.current = onTouchDragHover;

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    let pressTimer: number | null = null;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let hoveredStatus: Status | null = null;

    function clearPressTimer() {
      if (pressTimer !== null) {
        window.clearTimeout(pressTimer);
        pressTimer = null;
      }
    }

    function endDrag() {
      dragging = false;
      setDragPos(null);
      onTouchDragHoverRef.current(null);
      if (hoveredStatus) onStatusChangeRef.current(taskIdRef.current, hoveredStatus);
      hoveredStatus = null;
    }

    function onPointerDown(e: PointerEvent) {
      if (e.pointerType === "mouse") return;
      startX = e.clientX;
      startY = e.clientY;
      pressTimer = window.setTimeout(() => {
        dragging = true;
        setDragPos({ x: e.clientX, y: e.clientY });
      }, LONG_PRESS_MS);
    }

    function onPointerMove(e: PointerEvent) {
      if (e.pointerType === "mouse") return;
      if (!dragging) {
        if (Math.hypot(e.clientX - startX, e.clientY - startY) > MOVE_CANCEL_THRESHOLD) {
          clearPressTimer();
        }
        return;
      }
      e.preventDefault();
      setDragPos({ x: e.clientX, y: e.clientY });
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const columnEl = el?.closest<HTMLElement>("[data-column-status]");
      const status = (columnEl?.dataset.columnStatus as Status | undefined) ?? null;
      if (status !== hoveredStatus) {
        hoveredStatus = status;
        onTouchDragHoverRef.current(status);
      }
    }

    function onPointerUp() {
      clearPressTimer();
      if (dragging) endDrag();
    }

    card.addEventListener("pointerdown", onPointerDown);
    card.addEventListener("pointermove", onPointerMove, { passive: false });
    card.addEventListener("pointerup", onPointerUp);
    card.addEventListener("pointercancel", onPointerUp);

    return () => {
      clearPressTimer();
      card.removeEventListener("pointerdown", onPointerDown);
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerup", onPointerUp);
      card.removeEventListener("pointercancel", onPointerUp);
    };
  }, []);

  return (
    <>
      <div
        ref={cardRef}
        className={`task-card${isOverdue ? " task-card--overdue" : ""}${dragPos ? " task-card--dragging" : ""}`}
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData("text/plain", String(task.id));
          e.dataTransfer.effectAllowed = "move";
        }}
        onDoubleClick={() => onEdit(task)}
      >
        <div className="task-card-header">
          <span className={`priority-badge priority-${task.priority}`}>{t(`priority.${task.priority}`)}</span>
          <button className="task-delete" onClick={() => onDelete(task.id)} aria-label={t("deleteTask")}>
            ×
          </button>
        </div>
        <h3 className="task-name">{task.name}</h3>
        <p className="task-assignee">{task.assignee}</p>
        {task.due_date && (
          <p className="task-due-date">
            {t("dueDateLabel")} {task.due_date}
          </p>
        )}
      </div>
      {dragPos && (
        <div className="task-drag-ghost" style={{ left: dragPos.x, top: dragPos.y }}>
          <span className={`priority-badge priority-${task.priority}`}>{t(`priority.${task.priority}`)}</span>
          <strong>{task.name}</strong>
        </div>
      )}
    </>
  );
}
