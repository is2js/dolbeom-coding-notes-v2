import sqlite3
from contextlib import closing
from pathlib import Path

database = Path(__file__).with_name("cards.sqlite3")
with closing(sqlite3.connect(database.as_uri() + "?mode=ro", uri=True)) as db:
    for row in db.execute("SELECT id, title, minutes, description FROM lessons ORDER BY id"):
        print(*row, sep=" | ")
