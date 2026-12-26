# Version ③ — Cursor initial prompt（定稿：htmx + SQLite + 英文）

> 用法：在 Cursor 里 **File → Open Folder 打开 `week8/v3-django-cursor`**（不是仓库根目录），开 Agent 模式，粘贴下面 `---` 之间的英文部分。
> 行为对照 v1 的 `frontend/app.js` 和 v2 的 `src/App.tsx`，保证三个版本功能一致。

---

## Purpose
Build a single-page Notes app with **Django (full stack, server-rendered templates)** in the **current folder**: create, list, edit in place, and delete notes, with validation and persistence.
Interactivity uses **htmx** with Django template partials (no React, no build step, no npm).
Storage is **SQLite** (Django default).
There is **no login / authentication**: every visitor sees and edits the same shared list. Do not use Django admin, auth views, or sessions-based messages for this page.

## Environment (Windows 11, PowerShell 5.1, Python 3.14) — important
- Windows Smart App Control blocks unsigned `.exe` files, including pip-generated launchers such as `django-admin.exe`. **Always** invoke tools through Python:
  `python -m venv .venv`, `.venv\Scripts\python -m pip install ...`, `.venv\Scripts\python -m django startproject config .`, `.venv\Scripts\python manage.py ...`.
  Never call `django-admin`, `pip`, or other `Scripts\*.exe` launchers directly.
- Use a Django version that officially supports Python 3.14, and only pure-Python dependencies. Pin versions in `requirements.txt`.
- Do not use `&&` in PowerShell commands.
- If any command is blocked by Smart App Control (e.g. `.venv\Scripts\python.exe` itself), stop and tell me — do not try to disable security features or download other binaries.

## Project layout
- Django project package named `config`, one app named `notes`, `manage.py` in the current folder.
- Templates in `notes/templates/notes/` : a full page template plus small partials (one note row in view mode, one note row in edit mode).
- Load htmx from a CDN with a pinned version via a `<script>` tag. Any extra JS goes in one small static file; keep it short.

## Data model
`Note` with: `id` (auto), `title` (CharField, max 200), `content` (TextField), `created_at` (auto_now_add), `updated_at` (auto_now).
Add **database-level** `CheckConstraint`s so that `title` and `content` are rejected when empty after trimming. Use the `condition=` argument (the old `check=` argument was removed in Django 6.0), e.g.
`models.CheckConstraint(condition=GreaterThan(Length(Trim("title")), 0), name="note_title_not_blank")` with `GreaterThan` from `django.db.models.lookups`. Include them in the migration. Default ordering: `-created_at`.
Update notes with `note.save()` (not `QuerySet.update()`), so `auto_now` refreshes `updated_at`.

## Page (single page, top to bottom)
1. Heading: **Modern Software Dev Starter**
2. Create form, one row: single-line input "Title", single-line input "Content", button **Add**.
3. Message line directly under the form (used for success and error messages).
4. Notes list, newest first. Each row shows `title: content` as plain text, then buttons **Edit** and **Delete**. No timestamps.
5. Empty state: when there are no notes, the list area shows nothing — no placeholder text.
6. Edit mode (one row): the text is replaced by two single-line inputs prefilled with the current title and content, then buttons **Save** and **Cancel**. Edit and Delete are hidden while editing.

The initial page load must be fully rendered by the Django template (the list is not fetched by JS).

## Routes
Use only GET and POST (no PUT/DELETE, so `request.POST` works and CSRF stays simple):
- `GET /` — full page
- `POST /notes/` — create
- `GET /notes/<id>/edit/` — edit-mode row partial
- `GET /notes/<id>/` — view-mode row partial (used by Cancel)
- `POST /notes/<id>/update/` — save
- `POST /notes/<id>/delete/` — delete

CSRF protection stays on: send the token with every htmx request (e.g. `hx-headers` on `<body>`).
Validate on the server with a Django `Form` / `ModelForm` (strip whitespace, required fields). A validation failure responds with HTTP **422** and the error message. A 422 (or any error / network failure) must **not** swap any HTML — the form or edit row stays exactly as the user left it — but its message must appear in the message line (not silently ignored).

Messages: use **one** mechanism everywhere — a single small JS function `showMessage(text, level)` that writes to the message line and clears success messages after 3 s. Server-side outcomes reach it through one consistent channel (e.g. an `HX-Trigger` response header, or handling `htmx:afterRequest` / `htmx:responseError` / `htmx:sendError`); browser-side validation and network errors call it directly.

## User flows
Message rules (same for all flows; button/message text in **English**): success messages disappear after 3 seconds; error messages stay until the next message replaces them.

**Create**
1. On Add (button or Enter), validate in the browser first: title and content must be non-empty after trimming. If not, show "Title and content cannot be empty" (name exactly which field(s) are empty) and send no request.
2. The server validates again (trim, non-empty).
3. On success: insert the new row at the top of the list without a full page reload, clear both inputs, show "Added".
4. On failure: keep the inputs as they are, do not change the list, show "Create failed: <error message>".

**Edit**
1. Edit → that row switches to edit mode (server-rendered partial).
2. Save → same browser validation as Create; if invalid, show the error and stay in edit mode.
3. Disable Save while the request is in flight.
4. On success: the row switches back to view mode with the updated note, show "Saved".
5. On failure (validation or server/network error): stay in edit mode with the user's input kept, re-enable Save, show "Save failed: <error message>".
6. Cancel → back to view mode with the original values, no write request.

**Delete (optimistic)**
1. Delete → browser `confirm("Delete this note?")`. If cancelled, do nothing.
2. Hide the row immediately (e.g. `display: none`, do **not** remove it from the DOM yet), then send the request.
3. On success: remove the row, show "Deleted".
4. On failure (non-2xx response **or** network error): un-hide the row so it is back in its **original position**, show "Delete failed: <error message>".

## Constraints
- Keep it simple: no extra features (no search, tags, pagination, dark mode), no CSS framework, no JS framework besides htmx.
- `.gitignore` in this folder must ignore `.venv/`, `db.sqlite3`, `__pycache__/`. Do not commit a real `SECRET_KEY`; read it from an env var with a dev-only fallback, and document this.
- Write Django tests (`python manage.py test`) covering: the DB constraint rejects a whitespace-only title when saving directly (bypassing form validation), create/update/delete views, 422 on invalid input, `updated_at` changes after an update.

## Design
Plain and minimal: light gray page background, content centered in a white card about 720px wide, system font, simple bordered buttons. No icons, no animations.

## Done when
- I can add, edit, cancel an edit, and delete notes, and the list survives a page reload and a server restart.
- Whitespace-only title or content is rejected in the browser, by the Django form, and by the database.
- If a delete fails (e.g. server stopped), the note reappears in its original position with an error message.
- `python manage.py test` passes.
- `README.md` explains: create venv, install, `migrate`, `runserver`, run tests — all with the `python -m` / `.venv\Scripts\python` style commands above.

---

## 审查时重点看（生成后对照）
- 用的是 `condition=` 还是已删除的 `check=`？（后者在 Django 6 直接报错）注意 SQLite 的 `TRIM()` 只去空格，不去 tab/换行——这算已知差异，写进 README 的 known issues 即可。
- migration 文件里有没有两条 CheckConstraint？用 shell 直接 `Note.objects.create(title="  ", content="x")` 会不会抛 IntegrityError？
- `updated_at` 用的是 `auto_now`：只在 `.save()` 时更新，`QuerySet.update()` 不会更新——看 update 视图用的是哪种。
- htmx 请求带了 CSRF token 吗？422 有没有被正确显示（htmx 默认不交换 4xx 响应）？
- 删除是"隐藏→失败再显示"还是"删掉→失败再插回"？位置对不对？网络错误（停掉 server）也能恢复吗？
- README 和 Cursor 自己跑的命令里有没有出现 `django-admin` / `pip` 这类会被智能应用控制拦的 exe？
- 提交前 `git status`：`notes/templates/`、`notes/migrations/` 都在吗？`db.sqlite3`、`.venv/` 没进来吧？
