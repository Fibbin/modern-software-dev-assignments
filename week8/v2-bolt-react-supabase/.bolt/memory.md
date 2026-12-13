# Project memory

## Product intent & audience

- Single-page Notes app (React + TypeScript + Vite) backed directly by Supabase (Postgres) via `@supabase/supabase-js`; no custom backend, no Bolt built-in database, no auth — all visitors share one notes list.
- Features: create, list (newest first), edit in place, optimistic delete, frontend + DB validation, persistence across reloads.
- Deliberately minimal scope: no routing, no state library, no UI component library, no search/tags/dark mode.

## Brand personality & voice

- Utilitarian, plain, no personality/branding; plain-text messages ("Added", "Saved", "Deleted", "Create failed: …").

## Visual design & UX direction

- Light gray page background; single white card ~720px wide, centered; system font; simple bordered buttons; no icons, no animations.
- Layout top-to-bottom: heading "Modern Software Dev Starter" → one-row create form (Title, Content, Add) → message line → notes list (`title: content` plain text with Edit/Delete). No timestamps shown; empty state renders nothing (no placeholder).
- Edit mode: row swaps to two prefilled inputs with Save/Cancel; Edit/Delete hidden while editing; Save disabled while request is in flight.
- Messages: success auto-dismiss after 3s; errors persist until replaced.

## Decisions, constraints & rationale

- Supabase migration: `notes` table (`id bigint identity`, `title`/`content` NOT NULL with `trim(...) <> ''` CHECK), `updated_at` trigger on UPDATE; RLS enabled with 4 `anon` policies (select/insert/update/delete) plus explicit `grant` to `anon` (grants aren't automatic on new tables).
- Frontend uses only the anon/publishable key; `service_role` must never appear; config via `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`; `.env` gitignored, `.env.example` provided.
- supabase-js doesn't throw: every call checks returned `error`; update/delete chain `.select()` and treat 0 rows affected as failure.
- Optimistic delete: remove row immediately, `confirm()` first, and on failure reinsert at the original position (not end, no reload) with error message.
- Validation is duplicated client-side (trim-non-empty, naming which field is empty) and enforced server-side via CHECK constraints.
- Readiness criteria: build/typecheck pass; flows (add/edit/cancel/delete/failure recovery) implemented and DB state verified; no interactive UI test performed.

## Open questions & assumptions

- Assumed no styling beyond the specified plain/minimal spec (no Tailwind utility flourishes despite template availability).
- Assumed Supabase project connection stays valid; no handling for env vars missing at runtime beyond standard failure paths.
- Chinese review checklist in the prompt suggests the user may re-audit DB constraints, error handling, and secret leakage — keep these intact in future edits.