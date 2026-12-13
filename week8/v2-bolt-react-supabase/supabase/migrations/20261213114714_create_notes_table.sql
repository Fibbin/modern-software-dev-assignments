/*
# Create notes table (single-tenant, no auth)

1. New Tables
- `notes`
  - `id` (bigint, generated always as identity, primary key)
  - `title` (text, not null, must not be empty after trimming)
  - `content` (text, not null, must not be empty after trimming)
  - `created_at` (timestamptz, not null, defaults to now())
  - `updated_at` (timestamptz, not null, defaults to now())

2. Functions & Triggers
- `set_updated_at`: PL/pgSQL function that returns `now()`.
- Trigger `notes_set_updated_at` runs before every UPDATE on `notes` and sets `updated_at = now()`.

3. Security
- Enable RLS on `notes`.
- Four separate policies for the `anon` role (no auth in this app), one per verb:
  SELECT, INSERT, UPDATE, DELETE — all rows are intentionally public/shared.
- Grant SELECT, INSERT, UPDATE, DELETE on `notes` to `anon` (the Data API does not
  grant access to new tables automatically).

4. Important Notes
- The CHECK constraints reject whitespace-only titles/contents at the database level,
  matching the frontend validation.
- `updated_at` is maintained by the trigger, never by the client.
*/

create table notes (
  id         bigint generated always as identity primary key,
  title      text not null check (trim(title) <> ''),
  content    text not null check (trim(content) <> ''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists notes_set_updated_at on notes;
create trigger notes_set_updated_at
  before update on notes
  for each row
  execute function set_updated_at();

alter table notes enable row level security;

grant select, insert, update, delete on notes to anon;

drop policy if exists "anon can select notes" on notes;
create policy "anon can select notes"
  on notes for select
  to anon
  using (true);

drop policy if exists "anon can insert notes" on notes;
create policy "anon can insert notes"
  on notes for insert
  to anon
  with check (true);

drop policy if exists "anon can update notes" on notes;
create policy "anon can update notes"
  on notes for update
  to anon
  using (true)
  with check (true);

drop policy if exists "anon can delete notes" on notes;
create policy "anon can delete notes"
  on notes for delete
  to anon
  using (true);
