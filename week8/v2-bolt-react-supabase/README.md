# Notes App

A single-page notes app: add, edit in place, and delete notes. All notes are
shared (no login), and data persists in Supabase (Postgres).

## Setup

1. Install dependencies:

   ```
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in the two values from your Supabase
   project settings (Settings → API). Only the **anon / publishable** key is
   used — never the service_role secret key:

   ```
   VITE_SUPABASE_URL=https://<your-project>.supabase.co
   VITE_SUPABASE_ANON_KEY=<your-anon-key>
   ```

3. Run the dev server:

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
