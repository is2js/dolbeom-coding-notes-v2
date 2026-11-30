# 10강 · 같은 프로젝트를 PyCharm에서 열기

`.venv`가 아직 없다면 `py -3 -m venv .venv`로 만듭니다. 이 프로젝트에서는 Python 3.10 이상을 사용합니다.

1. PyCharm에서 File → Open을 선택하고 `git-practice`를 엽니다. Settings → Python Interpreter에서 `.venv\Scripts\python.exe`를 선택합니다.
2. Settings → Plugins에서 VSCode Keymap을 찾아 설치하고 Keymap 설정에서 적용합니다. 파일 찾기(Ctrl+P)로 `check_card.py`를 엽니다.
3. `return` 왼쪽 여백을 눌러 중단점을 찍습니다. 파일을 우클릭해 Debug를 선택하고 `lesson`의 내용을 봅니다. Resume을 누르면 다음 한 줄이 나옵니다.

```text
Git · 25분
```

터미널로 같은 파일을 실행할 때는 `.\.venv\Scripts\python.exe check_card.py`를 사용합니다.
