"""중간부터 따라올 때 쓰는 두 장짜리 연습 파일입니다."""
import sqlite3
from contextlib import closing
from pathlib import Path

path = Path(__file__).with_name("cards.sqlite3")
if path.exists():
    raise SystemExit("기존 cards.sqlite3가 있습니다. 그 파일로 migrate.py를 실행하세요.")

with closing(sqlite3.connect(path)) as db, db:
    db.execute("""
        CREATE TABLE lessons (
            id INTEGER PRIMARY KEY,
            title TEXT NOT NULL,
            minutes INTEGER NOT NULL CHECK (minutes > 0),
            description TEXT NOT NULL
        )
    """)
    db.executemany(
        "INSERT INTO lessons (title, minutes, description) VALUES (?, ?, ?)",
        [
            ("윈도우 터미널", 30, "폴더를 확인하고 탐색기와 오갑니다."),
            ("Git", 25, "변경을 확인하고 기록합니다."),
        ],
    )
print("cards.sqlite3에 카드 두 장을 넣었습니다.")
