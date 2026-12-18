# Quick Notes

One or two sentences: what the app does and who it is for.

![Screenshot](screenshot.png)
<!-- Add screenshots of the app to the repository and link them here. -->

## Built with
Python, Flask, SQLite, HTML, CSS, JavaScript (fetch)

## Run it on your computer
Requirements: Python 3.10 or newer.

Windows (PowerShell):
```
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python app.py
```
macOS / Linux:
```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```
Open http://127.0.0.1:5000

## API
| Method | Path | What it does |
|---|---|---|
| GET | `/notes` | All notes, newest first |
| POST | `/notes` | Save a note: {"text": "..."} |

## How I tested it
Start the server, then run `python check_notes.py` in another terminal. Paste the result here.

## Project structure
```
app.py            Flask server and API routes
static/           index.html, app.js, style.css
```

## What I learned
- ...

## Credits
List any images, icons or code you used, with links.
