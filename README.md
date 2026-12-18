# QuickNotes

A lightweight, persistent full-stack Quick Note web application built with **Python Flask**, **SQLite**, **HTML5**, **CSS3**, and **JavaScript (`fetch`)**. QuickNotes lets users capture, validate, and review notes in a clean single-page interface without full-page reloads.

![QuickNotes Application Screenshot](screenshots/quick_note_application.png)

---

## Project Overview

QuickNotes provides a distraction-free workspace for writing short notes, reminders, and tasks. Every note submitted in the browser is validated on the Flask backend, stored in a persistent file-based SQLite database (`notes.db`), and immediately rendered newest-first via asynchronous `fetch()` requests.

### Problem Statement

Temporary browser-only note apps lose data as soon as the page refreshes or the browser closes, while basic server-rendered forms cause jarring full-page reloads on every submission. QuickNotes solves both problems by pairing an asynchronous single-page JavaScript client with a RESTful Flask API backed by durable SQLite storage.

### Project Objectives

- Build a clean, responsive single-page HTML/CSS/JS frontend with zero page reloads.
- Expose JSON REST endpoints (`GET /notes` and `POST /notes`) using Flask.
- Persist notes reliably in a file-based SQLite database (`notes.db`) that survives server restarts.
- Enforce strict server-side input validation (rejecting empty, whitespace-only, non-string, oversized, and malformed JSON payloads with HTTP `400`).
- Verify correctness with automated checks (`check_notes.py`) and manual HTTP tests.

---

## Features

- **Instant Note Creation**: Save notes asynchronously using the Fetch API (`POST /notes`) without reloading the page (`event.preventDefault()`).
- **Newest-First Ordering**: Notes are returned ordered by `created_at DESC, id DESC` so the most recent note always appears at the top, even when two notes are created within the same second.
- **Persistent SQLite Storage**: Automatically initializes `notes.db` alongside `app.py` regardless of the terminal's working directory.
- **Server-Side Validation**: Independently rejects missing fields, non-string values, empty or whitespace-only text, malformed JSON, and notes exceeding 1,000 characters with HTTP `400`.
- **Safe DOM Rendering**: Uses `document.createElement()` and `textContent` (never `innerHTML`) to prevent XSS when displaying user-written notes.
- **Responsive SaaS-Style UI**: Clean composer with live character counter (`0 / 1000`), `Ctrl+Enter` / `Cmd+Enter` submit shortcut, API connectivity status pill, loading/empty states, and clear inline feedback banners.

---

## Built With

- **Backend**: Python 3.11+, Flask 3.1.0
- **Database**: SQLite (`sqlite3` from Python standard library)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (`fetch`)

---

## Architecture & Request Flow

When a user writes a note and clicks **Save Note** (or presses `Ctrl+Enter`):

1. **Browser (`static/index.html` + `static/app.js`)**: `event.preventDefault()` cancels the default HTML form reload. Client-side validation checks for empty input for immediate UX feedback, disables the button to prevent duplicate submissions, and sends an asynchronous `fetch("/notes", { method: "POST", ... })` JSON request.
2. **Flask Backend (`app.py`)**: Parses the JSON payload and runs `validate_note_payload()`. Invalid or empty payloads are rejected immediately with HTTP `400` and a JSON `{"error": "..."}` response.
3. **SQLite Database (`database.py` -> `notes.db`)**: Validated, trimmed text is inserted using a parameterized `INSERT INTO notes (text) VALUES (?)` query, committed, and read back by `lastrowid`.
4. **JSON Response & UI Refresh**: Flask returns HTTP `201 Created` with the newly created note object. `app.js` clears the textarea, shows a success banner, requests `GET /notes`, converts SQLite UTC timestamps to the browser's local time, and rebuilds the list safely using `textContent`.
5. **Restart Persistence**: Because `notes.db` is stored on disk next to `app.py`, stopping and restarting the Flask server preserves all saved notes.

---

## Project Structure

```text
virtualworks-full-stack-development-task-1/
├── app.py                   # Main Flask entry point and REST API routes
├── database.py              # SQLite connection, schema initialization, and parameterized queries
├── notes.db                 # Persistent SQLite database (auto-created on first run)
├── requirements.txt         # Python dependencies (Flask)
├── README.md                # Project documentation
├── .gitignore               # Excludes .venv/, __pycache__/, *.db, and test markers
├── screenshots/
│   └── quick_note_application.png
├── static/
│   ├── index.html           # Single-page QuickNotes HTML structure
│   ├── style.css            # Responsive styling and card layout
│   └── app.js               # Fetch API client, DOM rendering, and form handling
├── starter/                 # Original supplied starter files (preserved for reference)
├── api_contract.md          # Official endpoint & response specification
├── check_notes.py           # Official automated verification script
├── curl_tests.md            # Manual curl / PowerShell test commands
├── README.txt               # Original internship task overview
├── README_template.md       # Original documentation template
├── request_flow.png         # Supplied request-flow diagram
└── sqlite_guide.md          # Supplied SQLite best-practices reference
```

---

## Database Schema

`database.py` resolves the database path relative to itself (`Path(__file__).with_name("notes.db")`), ensuring `notes.db` is always created and read next to `app.py` regardless of the directory from which you start the server. The file and table are created automatically at startup if they do not exist:

```sql
CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

> **Timestamp Note**: SQLite `CURRENT_TIMESTAMP` stores timestamps in UTC (`YYYY-MM-DD HH:MM:SS`). The API returns the stored UTC string directly as specified in `api_contract.md`, and `static/app.js` formats it into the user's local date and time in the browser (with the original UTC string available on hover via the `<time title="...">` attribute).

---

## API Documentation

| Method | Path | Description | Success Status |
|---|---|---|---|
| `GET` | `/` | Serves the single-page QuickNotes web interface | `200 OK` |
| `GET` | `/notes` | Returns all saved notes ordered newest first | `200 OK` |
| `POST` | `/notes` | Validates and saves a new note into SQLite | `201 Created` |

### `GET /notes`

Returns a JSON array of all saved notes ordered newest first (`ORDER BY created_at DESC, id DESC`), or `[]` when no notes exist.

**Response (`200 OK`)**:

```json
[
  {
    "id": 2,
    "text": "Test POST /notes validation for empty strings and invalid JSON.",
    "created_at": "2026-12-18 14:34:28"
  },
  {
    "id": 1,
    "text": "Review API contract and verify SQLite schema persistence.",
    "created_at": "2026-12-18 14:34:28"
  }
]
```

### `POST /notes`

Creates a new note after trimming leading and trailing whitespace.

**Request (`Content-Type: application/json`)**:

```json
{
  "text": "Complete my internship project"
}
```

**Success Response (`201 Created`)**:

```json
{
  "id": 3,
  "text": "Complete my internship project",
  "created_at": "2026-12-18 14:35:00"
}
```

**Validation Error Responses (`400 Bad Request`)**:

- Malformed JSON or non-object payload:

```json
{
  "error": "Send JSON like {\"text\": \"...\"}"
}
```

- Missing `text`, `null`, non-string value, empty string, or whitespace-only string:

```json
{
  "error": "Write something before saving."
}
```

- Note longer than 1,000 characters:

```json
{
  "error": "Notes can be at most 1000 characters."
}
```

### HTTP Status Codes

| Status Code | Meaning | When Returned |
|---|---|---|
| `200 OK` | Request succeeded | `GET /` or `GET /notes` returns the page or JSON note list |
| `201 Created` | Resource created | `POST /notes` validates and inserts a new note into SQLite |
| `400 Bad Request` | Invalid input | Empty/whitespace text, missing `text`, non-string `text`, >1,000 chars, or invalid JSON |
| `500 Internal Server Error` | Server/database error | Unexpected `sqlite3.Error` while reading or writing `notes.db` |

---

## Installation & Running Locally

**Prerequisites**: Python 3.10 or newer (`python --version`).

### 1. Clone and Enter the Project Directory

```bash
git clone <your-repository-url>
cd virtualworks-full-stack-development-task-1
```

### 2. Create a Virtual Environment & Install Dependencies

**Windows (PowerShell)**:

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python app.py
```

**macOS / Linux**:

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```

### 3. Open the Application

Open your browser and visit:

```text
http://127.0.0.1:5000
```

> If port `5000` is already in use, set `PORT` before launching:
> - **PowerShell**: `$env:PORT="5001"; .venv\Scripts\python app.py`
> - **macOS / Linux**: `PORT=5001 .venv/bin/python app.py`

---

## Testing & Verification

### 1. Official Automated Checker (`check_notes.py`)

With the Flask server running on `http://127.0.0.1:5000`, run in another terminal:

```bash
python check_notes.py
```

*(If using a custom port such as `5001`, run `python check_notes.py --base http://127.0.0.1:5001`.)*

**Verified Output**:

```text
PASS  GET /notes answers 200 with a JSON list
PASS  POST /notes with empty text is refused with 400
PASS  POST /notes with only spaces is refused with 400
PASS  POST /notes with no text field is refused with 400
PASS  POST /notes with a number instead of text is refused with 400
PASS  POST /notes with a body that is not JSON is refused with 400
PASS  POST /notes with text is accepted (200 or 201)
PASS  POST /notes replies 201 with the saved note (api_contract.md)
PASS  both new notes are in GET /notes
PASS  newest first: the second note comes before the first
PASS  every note has id, text and created_at

7 passed, 0 failed
```

### 2. Server Restart Persistence Test

Stop the Flask server (`Ctrl+C`), start it again (`python app.py`), and run:

```bash
python check_notes.py --after-restart
```

**Verified Output**:

```text
PASS  GET /notes answers 200 with a list
PASS  the note saved before the restart is still there

2 passed, 0 failed
```

### 3. Manual API Testing (`curl` & PowerShell)

**macOS / Linux / Git Bash**:

```bash
curl http://127.0.0.1:5000/notes
curl -i -X POST http://127.0.0.1:5000/notes -H "Content-Type: application/json" -d '{"text": "My first QuickNotes note"}'
curl -i -X POST http://127.0.0.1:5000/notes -H "Content-Type: application/json" -d '{"text": "   "}'
```

**Windows PowerShell**:

```powershell
Invoke-RestMethod http://127.0.0.1:5000/notes
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:5000/notes -ContentType "application/json" -Body '{"text": "My first QuickNotes note"}'
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:5000/notes -ContentType "application/json" -Body '{"text": "   "}'
```

---

## Limitations

- Uses Flask's built-in development server (`127.0.0.1:5000`), intended for local development and internship evaluation rather than public production traffic (use a WSGI server such as Gunicorn or Waitress for production).
- Single-user local workspace without authentication, note editing, or note deletion, in strict compliance with the Task 1 specification.

---

## What I Learned

- Structuring a clean Flask + SQLite backend with parameterized queries, automatic schema initialization, and directory-independent database paths (`Path(__file__).with_name("notes.db")`).
- Designing RESTful validation that enforces API contracts independently of client-side UI checks and returns consistent `400` / `201` JSON responses.
- Building a responsive, XSS-safe single-page frontend using `fetch()` and `textContent` so notes update seamlessly without browser reloads.

## Credits

- Starter project structure, API contract (`api_contract.md`), automated checker (`check_notes.py`), and reference guides provided by **VirtualWorks Full Stack Development Internship (Task 1)**.
- Custom inline SVG icons authored directly in `static/index.html`.
