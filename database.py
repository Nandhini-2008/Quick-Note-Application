"""SQLite persistence layer for the QuickNotes application."""

import sqlite3
from contextlib import closing
from pathlib import Path
from typing import Any

# Always store notes.db alongside the application files regardless of CWD.
DB_PATH = Path(__file__).with_name("notes.db")


def get_connection() -> sqlite3.Connection:
    """Open a connection to the persistent SQLite database."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create the notes table if it does not already exist."""
    with closing(get_connection()) as conn, conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                text TEXT NOT NULL,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )


def get_all_notes() -> list[dict[str, Any]]:
    """Return all saved notes ordered newest first with deterministic tie-breaking."""
    with closing(get_connection()) as conn:
        rows = conn.execute(
            """
            SELECT id, text, created_at
            FROM notes
            ORDER BY created_at DESC, id DESC
            """
        ).fetchall()
    return [dict(row) for row in rows]


def create_note(text: str) -> dict[str, Any]:
    """Insert a validated note and return the saved record."""
    with closing(get_connection()) as conn, conn:
        cursor = conn.execute(
            "INSERT INTO notes (text) VALUES (?)",
            (text,),
        )
        row = conn.execute(
            "SELECT id, text, created_at FROM notes WHERE id = ?",
            (cursor.lastrowid,),
        ).fetchone()
    return dict(row)
