# Version 1 — FastAPI + SQLite + Vanilla JS

A Notes application supporting CRUD operations and input validation, built with FastAPI, SQLite, and Vanilla JS.

## Prerequisites

Python 3.10+ (tested on 3.14)

## Installation

All commands below are for PowerShell.

Open PowerShell and create a virtual environment (`venv`) inside the version folder, starting from the repository root.

No output means success—a `.venv` folder will be created, and `(.venv)` will appear before your prompt:

```powershell
cd week8\v1-fastapi-vanilla-sqlite
python -m venv .venv
.\.venv\Scripts\Activate.ps1

```

Install `requirements.txt`:

```powershell
python -m pip install -r requirements.txt

```

## Running

When opening a new PowerShell window, `cd` into the version folder and reactivate the `venv` first. **Start from the repository root!**

```powershell
cd <path-to-repo>\week8\v1-fastapi-vanilla-sqlite
.\.venv\Scripts\Activate.ps1

```

Start the server:

```powershell
$env:PYTHONPATH="."; python -m uvicorn backend.app.main:app --reload

```

Open in browser: `[http://127.0.0.1:8000/](http://127.0.0.1:8000/)`

Run tests:

```powershell
$env:PYTHONPATH="."; python -m pytest -q backend/tests

```

## Configuration

Environment variables: `DATABASE_PATH` in `db.py` (defaults to `./data/app.db`).

## Changes from Week 7

### Generated with Claude Code

Changes compared to Week 7 (AI-generated):

* **Task 1: Delete**
* Backend: Added `DELETE /notes/{id}`, returning `204` on success and `404` if not found.
* Frontend: Added a "Delete" button next to each note. Clicking it prompts "Are you sure you want to delete this?". Upon confirmation, it uses optimistic UI updates: removes the note from the UI immediately, restores it with an error message if the request fails, and displays "Deleted" on success.


* **Task 2: Edit**
* Frontend: Added an "Edit" button next to each note. Clicking it turns the note into inline input fields.
* Saving calls the existing `PATCH /notes/{id}` endpoint.
* Canceling closes the input fields and restores the original content.


* **Task 3: Validation**
* Backend: `title` and `content` cannot be empty after trimming leading and trailing whitespace; returns `422` if violated.
* Frontend: Checks that trimmed `title` and `content` are non-empty before submitting. If empty, blocks the request and displays an error message. Applies to both creating and editing notes.



### Manual fixes

* Added `requirements.txt` so users have the baseline dependencies required to run the project.
* Fixed `conftest.py` by adding `engine.dispose()` (closes all connections in the pool and releases the file) to prevent `ERROR at teardown`—an error that occurs when cleaning up the temporary database file after tests finish, rather than an actual test failure.

## Known Issues

| Symptom | Cause | Solution |
| --- | --- | --- |
| `pip.exe` is blocked | Windows Smart App Control blocks unsigned `venv` launcher executables | Always use `python -m pip` / `python -m uvicorn` / `python -m pytest` |
| `DLL load failed while importing _xxx_cy` | SQLAlchemy's Cython `.pyd` files are unsigned | Set `$env:DISABLE_SQLALCHEMY_CEXT="1"` and reinstall the pure-Python version using `--no-binary sqlalchemy` |
| 31 warnings | Week 7 code predates current library versions (Pydantic `class Config`, FastAPI `on_event`) | Does not affect functionality; documented as a known issue |

If you encounter a "running scripts is disabled" error when activating the `venv`, run:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned

```

If `DLL load failed ... _immutabledict_cy` occurs on startup, reinstall SQLAlchemy as the pure-Python version.

**Press `Ctrl+C` first to stop the running process!**

```powershell
$env:DISABLE_SQLALCHEMY_CEXT="1"
python -m pip install --force-reinstall --no-deps --no-binary sqlalchemy sqlalchemy

```

Note: **Do not turn off Smart App Control**—once disabled, it cannot be turned back on without reinstalling Windows.