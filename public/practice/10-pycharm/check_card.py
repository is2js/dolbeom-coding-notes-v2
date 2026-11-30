def card_label(lesson):
    return f"{lesson['title']} · {lesson['minutes']}분"


card = {"title": "Git", "minutes": 25, "description": "변경을 확인하고 기록합니다."}
print(card_label(card))
