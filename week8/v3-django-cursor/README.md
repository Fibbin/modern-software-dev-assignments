# Notes

A single-page notes app: Django templates, htmx, and SQLite. There is no login. Everyone shares the same list.

## Prerequisites

- Python 3.12 or newer (Django 6 requires it; developed on Python 3.14)
- An internet connection in the browser: htmx is loaded from a CDN
- No Node.js, database server, or account is needed

## Setup

From this folder, in PowerShell:

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python manage.py migrate
.venv\Scripts\python manage.py runserver
```

Open http://127.0.0.1:8000/

Run tests:

```powershell
.venv\Scripts\python manage.py test
```

Invoke tools through Python (`python -m` / `.venv\Scripts\python`). Do not call `django-admin.exe` or `pip.exe` directly; Windows Smart App Control can block those launchers.

## Secret key

`SECRET_KEY` is read from the `DJANGO_SECRET_KEY` environment variable. If that variable is unset, Django uses the dev-only fallback `dev-only-insecure-key`. Set `DJANGO_SECRET_KEY` before using this project anywhere other than a local machine.

## Generation notes

Generated with Cursor (Agent mode) from `prompt.md` in one pass.

Manual fixes after generation:

- Create form: added `hx-disabled-elt` so Add is disabled while a request is in flight. Before this, a double click queued a second submit that ran on the already cleared inputs and replaced "Added" with a false "cannot be empty" error.
- Cancel button: set its own `hx-disabled-elt="this"`. It had inherited the edit form's selector, which matched nothing inside the button and logged a console error.
- Removed the unused `notes/admin.py` (the Django admin is not enabled).

Differences from the other versions:

- Pages are rendered on the server. Edit and Cancel each make a request to fetch the HTML for that row.
- Button and message text is English, as in version 2 (version 1 is Chinese).
- Titles are limited to 200 characters by the form.

## Known issues

If the htmx CDN cannot be reached, the list still renders but the buttons do not work.

SQLite's `TRIM()` removes spaces only, not tabs or newlines. The database checks use that function, so a title or content value that is only tabs can pass the check if it is saved while bypassing the form (for example `Note.objects.create`). The browser and the Django form both reject any whitespace-only value, which is the path the page uses.
