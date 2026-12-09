create table public.lesson_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id integer not null check (lesson_id between 1 and 10000),
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
alter table public.lesson_progress enable row level security;
revoke all on public.lesson_progress from anon, authenticated;
grant select, insert on public.lesson_progress to authenticated;
create policy "Read own lesson progress" on public.lesson_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own lesson progress" on public.lesson_progress for insert to authenticated with check ((select auth.uid()) = user_id);