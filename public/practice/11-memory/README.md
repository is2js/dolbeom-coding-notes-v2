# 11강 · 카드를 서버 메모리에 담기

`.venv`가 아직 없다면 `py -3 -m venv .venv`로 만듭니다. 이 프로젝트에서는 Python 3.10 이상을 사용합니다.

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --port 8000
```

브라우저에서 http://127.0.0.1:8000/ 와 http://127.0.0.1:8000/docs 를 엽니다. 서버를 멈추려면 터미널에서 Ctrl+C를 누릅니다.

시작하면 목록은 비어 있습니다. ‘Git 카드 보내기’를 누르면 POST /api/lessons가 카드 번호를 발급하고 GET /api/lessons로 목록을 갱신합니다. 새로고침한 뒤에도 보이는 카드는 서버를 멈췄다가 같은 명령으로 다시 실행하면 사라집니다. `main.py`에서 경로를, `store.py`에서 `lessons_by_id` 딕셔너리를 확인해 보세요. 이 실습에서는 서버 프로세스를 하나만 실행합니다.
