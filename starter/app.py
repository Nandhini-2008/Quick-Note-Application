r"""Quick Notes (starter). Complete every TODO, then delete the TODO comments.

Run it (no need to activate the virtual environment):
    Windows:        python -m venv .venv
                    .venv\Scripts\python -m pip install -r requirements.txt
                    .venv\Scripts\python app.py
    macOS / Linux:  python3 -m venv .venv
                    .venv/bin/python -m pip install -r requirements.txt
                    .venv/bin/python app.py
Then open http://127.0.0.1:5000  (another port: set PORT=5001 before starting).
"""
import os
import sqlite3
from contextlib import closing
from pathlib import Path

from flask import Flask, jsonify, request

DB_PATH = Path(__file__).with_name("notes.db")   # always next to app.py, wherever you start the server
MAX_LENGTH = 1000

app = Flask(__name__)


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row      # rows work like dicts: row["text"]
    return conn


def init_db():
    with closing(get_db()) as conn, conn:   # closing() closes the connection; "conn" commits the changes
        # TODO: create the notes table if it does not exist yet, with
        #       id INTEGER PRIMARY KEY, text TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        pass


@app.get("/")
def home():
    return app.send_static_file("index.html")


@app.get("/notes")
def list_notes():
    # TODO: select id, text and created_at for every note, newest first,
    #       and return them as a JSON list of objects (dict(row) turns a row into a dict)
    return jsonify({"error": "GET /notes is not written yet"}), 501


@app.post("/notes")
def add_note():
    data = request.get_json(silent=True)    # None when the body is not valid JSON
    # TODO: refuse anything that is not {"text": "<some text>"}: not a dict, no "text", not a string,
    #       empty after .strip(), or longer than MAX_LENGTH. Reply {"error": "..."} with status 400.
    # TODO: insert the stripped text with a ? placeholder, read the new row back (cursor.lastrowid)
    #       and return it as JSON with status 201
    return jsonify({"error": "POST /notes is not written yet"}), 501


init_db()

if __name__ == "__main__":
    app.run(debug=True, port=int(os.environ.get("PORT", "5000")))   # debug=True only on your own computer
