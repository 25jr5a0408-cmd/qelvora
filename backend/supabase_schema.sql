-- Optional Supabase table for QELVORA student learning progress
create table if not exists public.student_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  progress_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.student_progress enable row level security;

create policy "Students can view own progress"
  on public.student_progress for select
  using (auth.uid() = user_id);

create policy "Students can upsert own progress"
  on public.student_progress for insert
  with check (auth.uid() = user_id);

create policy "Students can update own progress"
  on public.student_progress for update
  using (auth.uid() = user_id);
