-- ReelScript AI: per-user cloud saved scripts
create table if not exists public.saved_scripts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  script jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists saved_scripts_user_created_idx
  on public.saved_scripts (user_id, created_at desc);

alter table public.saved_scripts enable row level security;

drop policy if exists "Users can read their own scripts" on public.saved_scripts;
create policy "Users can read their own scripts"
  on public.saved_scripts for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can save their own scripts" on public.saved_scripts;
create policy "Users can save their own scripts"
  on public.saved_scripts for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own scripts" on public.saved_scripts;
create policy "Users can delete their own scripts"
  on public.saved_scripts for delete to authenticated
  using (auth.uid() = user_id);
