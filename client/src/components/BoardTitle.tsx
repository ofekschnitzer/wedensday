import { useState } from "react";

const STORAGE_KEY = "task-board:title";
const DEFAULT_TITLE = "Task Board";

function loadTitle(): string {
  return localStorage.getItem(STORAGE_KEY) || DEFAULT_TITLE;
}

export default function BoardTitle() {
  const [title, setTitle] = useState(loadTitle);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(title);

  function startEditing() {
    setDraft(title);
    setEditing(true);
  }

  function save() {
    const next = draft.trim() || title;
    setTitle(next);
    localStorage.setItem(STORAGE_KEY, next);
    setEditing(false);
  }

  if (editing) {
    return (
      <input
        className="board-title-input"
        value={draft}
        autoFocus
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === "Enter") save();
          if (e.key === "Escape") setEditing(false);
        }}
      />
    );
  }

  return (
    <h1 onDoubleClick={startEditing} title="Double-click to rename">
      {title}
    </h1>
  );
}
