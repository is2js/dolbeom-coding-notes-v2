"""같은 폴더의 SQLite 카드를 PostgreSQL로 복사합니다. 원본은 읽기 전용입니다."""
import sqlite3
from contextlib import closing
from pathlib import Path

import store

DATABASE = Path(__file__).with_name("cards.sqlite3")
SELECT_CARDS = "SELECT id, title, minutes, description FROM lessons ORDER BY id"


def migrate():
    if not DATABASE.is_file():
        raise SystemExit("cards.sqlite3가 없습니다. 12강에서 카드를 추가하거나 seed_sqlite.py를 실행하세요.")
    with closing(sqlite3.connect(DATABASE.as_uri() + "?mode=ro", uri=True)) as source:
        source.row_factory = sqlite3.Row
        cards = [dict(row) for row in source.execute(SELECT_CARDS)]

    store.prepare()
    inserted = 0
    with store.connect() as target:
        # 확인부터 번호 갱신까지 다른 쓰기 요청은 기다립니다.
        target.execute("LOCK TABLE lessons IN SHARE ROW EXCLUSIVE MODE")
        for card in cards:
            existing = target.execute(
                "SELECT id, title, minutes, description FROM lessons WHERE id = %s",
                (card["id"],),
            ).fetchone()
            if existing == card:
                continue
            if existing is not None:
                raise ValueError(f"카드 번호 {card['id']}의 내용이 다릅니다. 양쪽 데이터를 확인하세요.")
            target.execute(
                "INSERT INTO lessons (id, title, minutes, description) "
                "VALUES (%(id)s, %(title)s, %(minutes)s, %(description)s)", card,
            )
            inserted += 1

        if inserted:
            # 다음 POST에서 기존 번호를 다시 쓰지 않도록 IDENTITY의 다음 값을 맞춥니다.
            target.execute("""
                SELECT setval(pg_get_serial_sequence('lessons', 'id'),
                              (SELECT MAX(id) FROM lessons))
            """)
    print(f"SQLite 카드 {len(cards)}장 확인 · 새로 옮긴 카드 {inserted}장")


if __name__ == "__main__":
    migrate()
