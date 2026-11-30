from itertools import count
from threading import Lock

lessons_by_id = {}
next_id = count(1)
lock = Lock()


def prepare():
    # 서버가 시작될 때 파이썬이 위의 빈 딕셔너리를 만듭니다.
    pass


def read_lessons():
    with lock:
        return list(lessons_by_id.values())


def add_lesson(lesson):
    with lock:
        card_id = next(next_id)
        card = {"id": card_id, **lesson}
        lessons_by_id[card_id] = card
        return card
