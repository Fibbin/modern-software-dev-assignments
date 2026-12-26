# Notes App

A single-page notes app: add, edit in place, and delete notes. All notes are
shared (no login), and data persists in Supabase (Postgres).

## Prerequisites

- Node.js 20.19+ or 22.12+ (required by Vite 7; developed on Node 24), which includes npm
- A free [Supabase](https://supabase.com) account and a project of your own

## Setup

1. Install dependencies:

   ```
   npm install
   ```

2. Create the database table: open your Supabase project's **SQL Editor**, paste
   the contents of `supabase/migrations/20261213114714_create_notes_table.sql`,
   and run it once. It creates the `notes` table, its constraints, and its
   access policies.

3. Copy `.env.example` to `.env` and fill in the two values from your Supabase
   project settings (Settings → API). Only the **anon / publishable** key is
   used — never the service_role secret key:

   ```
   VITE_SUPABASE_URL=https://<your-project>.supabase.co
   VITE_SUPABASE_ANON_KEY=<your-anon-key>
   ```

4. Run the dev server:

   ```
   npm run dev
   ```

`.env` is git-ignored and will not be committed.

## Features

- Create a note with a title and content (both required, trimmed).
- Edit any note in place, or cancel the edit.
- Delete with confirmation; if the delete request fails, the note reappears
  in its original position with an error message.
- Notes survive a page reload (stored in Supabase).
- Whitespace-only title or content is rejected in the browser and also by the
  database (CHECK constraints).

## Generation notes

Generated with bolt.new from `prompt.md` in one pass.

Manual changes after generation:

- Bolt set up its own database even though the prompt said not to. The migration
  was run in a separate Supabase project instead, and `.env` points to that project.
- Moved the files out of the extra `project/` folder in Bolt's zip export.
- Added `!src/lib/` to `.gitignore`, because the repository root ignores `lib/`
  and `src/lib/supabase.ts` would have been left out of the commit.

Differences from the other versions:

- There is no custom backend: the browser talks to Supabase directly, and
  server-side validation is done by database CHECK constraints instead of a 422 response.
- Only one note can be edited at a time.
- Button and message text is English, as in version 3 (version 1 is Chinese).

## Known issues

- There is no login, so anyone who has the URL and anon key can read and change all notes.
- PostgreSQL's `trim()` removes spaces only. A title of only tabs is rejected in
  the browser, but would be accepted if sent to the database directly.
