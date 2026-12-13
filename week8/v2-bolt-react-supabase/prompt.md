# Version ② — Bolt initial prompt

> 粘贴到 bolt.new 的是下面 `---` 之间的英文部分。
> 行为对照 v1 的 `frontend/app.js`，保证三个版本功能一致。

---

## Purpose
Build a single-page Notes app: create, list, edit in place, and delete notes, with validation and persistence.
Stack: React + TypeScript (Vite) frontend talking directly to **Supabase (Postgres)** via `@supabase/supabase-js`.
Do **not** use Bolt's built-in database, and do **not** write any custom backend server or Edge Functions.
There is **no login / sign-up / authentication**: every visitor sees and edits the same shared list of notes.

## Data model
Create this table in a Supabase migration exactly as written (keep the CHECK constraints):

```sql
create table notes (
  id         bigint generated always as identity primary key,
  title      text not null check (trim(title) <> ''),
  content    text not null check (trim(content) <> ''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

Also add a trigger so that `updated_at` is set to `now()` on every UPDATE.

## Page (single page, top to bottom)
1. Heading: **Modern Software Dev Starter**
2. Create form, one row: single-line input "Title", single-line input "Content", button **Add**.
3. Message line directly under the form (used for success and error messages, see flows).
4. Notes list, newest first (`created_at` descending). Each row shows `title: content` as plain text, then buttons **Edit** and **Delete**. Do not show timestamps.
5. Empty state: when there are no notes, the list area shows nothing — no placeholder text, no illustration.
6. Edit mode (one row): the text is replaced by two single-line inputs prefilled with the current title and content, followed by buttons **Save** and **Cancel**. The Edit and Delete buttons are hidden while editing.

## User flows
Message rules (same for all flows): success messages disappear after 3 seconds; error messages stay until the next message replaces them.

**Create**
1. On Add (button or Enter), validate in the frontend: title and content must be non-empty after trimming. If not, show an error such as "Title and content cannot be empty" (name exactly which field(s) are empty) and do not send a request.
2. Insert `{ title: title.trim(), content: content.trim() }`.
3. On success: clear both inputs, show "Added", reload the list.
4. On failure: keep the inputs as they are, show "Create failed: <error message>".

**Edit**
1. Edit → switch that row to edit mode.
2. Save → same frontend validation as Create; if invalid, show the error and stay in edit mode.
3. Disable Save while the request is in flight. Update with trimmed values.
4. On success: switch back to view mode showing the updated note, show "Saved".
5. On failure: stay in edit mode with the user's input kept, re-enable Save, show "Save failed: <error message>".
6. Cancel → back to view mode with the original values, no request.

**Delete (optimistic)**
1. Delete → browser `confirm("Delete this note?")`. If cancelled, do nothing.
2. Remove the row from the UI immediately, remembering its position.
3. Send the delete request.
4. On success: show "Deleted".
5. On failure: put the row back at the **same position** and show "Delete failed: <error message>".

## Constraints
- In the migration, `grant select, insert, update, delete on notes to anon;` (the project does not grant API access to new tables automatically).
- Enable Row Level Security on `notes`, and create policies for the `anon` role allowing select, insert, update and delete on all rows (no auth in this app).
- Only the Supabase **anon / publishable** key may be used in the frontend. Never use or reference the `service_role` / secret key.
- Read the URL and key from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Add `.env` to `.gitignore` and provide a `.env.example` with empty values.
- supabase-js does not throw on errors: always check the returned `error` and treat it as a failure.
- For update and delete, chain `.select()` and treat an empty result (0 rows affected) as a failure too.
- Keep it simple: no routing, no state-management library, no UI component library, no extra features (no search, no tags, no dark-mode toggle).

## Design
Plain and minimal: light gray page background, content centered in a white card about 720px wide, system font, simple bordered buttons. No icons, no animations.

## Done when
- I can add, edit, cancel an edit, and delete notes, and the list survives a page reload.
- Whitespace-only title or content is rejected in the browser, and is also rejected by the database if sent directly.
- If a delete fails (e.g. network offline), the note reappears in its original position with an error message.
- `.env` is not committed; the README explains how to set the two env vars and run `npm install` and `npm run dev`.

---

## 审查时重点看（生成后对照）
- migration 里的 CHECK 约束和 trigger 还在吗？RLS 开了吗？4 条 anon policy 都在吗？
- 每个 supabase 调用后有没有检查 `error`？update/delete 有没有 `.select()` 并检查空结果？
- 乐观删除失败时，是不是插回**原来的位置**（而不是末尾或重新加载）？
- 代码里有没有出现 service_role / secret key？`.env` 是否在 `.gitignore` 里？
