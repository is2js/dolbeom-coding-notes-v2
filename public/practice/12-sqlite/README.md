# 12강 · SQLite 파일에 저장하기

`.venv`가 아직 없다면 `py -3 -m venv .venv`로 만듭니다. 이 프로젝트에서는 Python 3.10 이상을 사용합니다.

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --port 8000
```

브라우저에서 http://127.0.0.1:8000/ 와 http://127.0.0.1:8000/docs 를 엽니다. 서버를 멈추려면 터미널에서 Ctrl+C를 누릅니다.

11강과 같은 화면에서 기본 카드 두 장과 ‘내 카드 한 장 추가하기’의 새 카드를 저장합니다. `store.py` 옆에 `cards.sqlite3` 파일이 생깁니다. 서버를 재시작한 뒤 세 카드가 남아 있는지 확인합니다. 다른 터미널에서 `.\.venv\Scripts\python.exe inspect_sqlite.py`를 실행해 파일의 행을 읽어 보세요. 다음 실습을 위해 이 파일을 같은 폴더에 보관합니다.
