create table tasks (
  id bigint generated always as identity primary key,
  name text not null,
  priority text not null check (priority in ('low', 'medium', 'high')),
  status text not null check (status in ('todo', 'in_progress', 'done')),
  assignee text not null,
  due_date date,
  created_at timestamptz not null default now()
);

alter table tasks enable row level security;

create policy "Allow public read access" on tasks
  for select using (true);

create policy "Allow public insert access" on tasks
  for insert with check (true);

create policy "Allow public update access" on tasks
  for update using (true);

create policy "Allow public delete access" on tasks
  for delete using (true);
