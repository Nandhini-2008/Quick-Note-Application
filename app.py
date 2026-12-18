"""QuickNotes Flask backend serving the single-page UI and JSON REST API."""

import os
import sqlite3
from typing import Any

from flask import Flask, jsonify, request

from database import create_note, get_all_notes, init_db

MAX_LENGTH = 1000

app = Flask(__name__)


def validate_note_payload(data: Any) -> tuple[str | None, str | None]:
    """Validate incoming POST /notes JSON payload according to api_contract.md."""
    if not isinstance(data, dict):
        return None, 'Send JSON like {"text": "..."}'

    raw_text = data.get("text")
    if not isinstance(raw_text, str):
        return None, "Write something before saving."

    clean_text = raw_text.strip()
    if not clean_text:
        return None, "Write something before saving."

    if len(clean_text) > MAX_LENGTH:
        return None, f"Notes can be at most {MAX_LENGTH} characters."

    return clean_text, None


@app.get("/")
def home():
    """Serve the single-page QuickNotes HTML interface."""
    return app.send_static_file("index.html")


@app.get("/notes")
def list_notes():
    """Return all saved notes as a JSON list ordered newest first."""
    try:
        notes = get_all_notes()
        return jsonify(notes), 200
    except sqlite3.Error:
        return jsonify({"error": "Could not load notes from the database."}), 500


@app.post("/notes")
def add_note():
    """Validate and save a new note into SQLite, returning HTTP 201 on success."""
    data = request.get_json(silent=True)
    clean_text, error_message = validate_note_payload(data)
    if error_message is not None:
        return jsonify({"error": error_message}), 400

    try:
        saved_note = create_note(clean_text)
        return jsonify(saved_note), 201
    except sqlite3.Error:
        return jsonify({"error": "Could not save note due to a database error."}), 500


init_db()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    debug = os.environ.get("FLASK_DEBUG", "").lower() in ("1", "true", "yes")
    app.run(host="127.0.0.1", port=port, debug=debug)
