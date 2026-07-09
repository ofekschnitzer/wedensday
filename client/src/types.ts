export type Priority = "low" | "medium" | "high";
export type Status = "todo" | "in_progress" | "done";

export interface Task {
  id: number;
  name: string;
  priority: Priority;
  status: Status;
  assignee: string;
  due_date: string | null;
  created_at: string;
}

export interface NewTask {
  name: string;
  priority: Priority;
  status: Status;
  assignee: string;
  due_date: string | null;
}
