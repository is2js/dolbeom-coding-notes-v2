import sqlite3
from contextlib import closing
from pathlib import Path

DATABASE = Path(__file__).with_name("cards.sqlite3")


def connect():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def prepare():
    with closing(connect()) as db, db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS lessons (
                id INTEGER PRIMARY KEY,
                title TEXT NOT NULL,
                minutes INTEGER NOT NULL CHECK (minutes > 0),
                description TEXT NOT NULL
            )
        """)


def read_lessons():
    with closing(connect()) as db:
        rows = db.execute("SELECT id, title, minutes, description FROM lessons ORDER BY id")
        return [dict(row) for row in rows]


def add_lesson(lesson):
    with closing(connect()) as db, db:
        cursor = db.execute(
            "INSERT INTO lessons (title, minutes, description) VALUES (?, ?, ?)",
            (lesson["title"], lesson["minutes"], lesson["description"]),
        )
        return {"id": cursor.lastrowid, **lesson}
