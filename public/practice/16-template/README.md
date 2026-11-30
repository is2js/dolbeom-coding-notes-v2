# 16강 · Jinja로 카드 HTML 렌더링하기

`.venv`가 아직 없다면 `py -3 -m venv .venv`로 만듭니다. 이 프로젝트에서는 Python 3.10 이상을 사용합니다.

```powershell
docker compose up -d db
docker compose ps
```

`db` 상태가 `healthy`가 될 때까지 잠시 기다립니다. 호스트는 `127.0.0.1`, 포트는 `5432`, DB 이름은 `cards`, 사용자는 `learner`, 로컬 실습 암호는 `cards-local-only`입니다. 5432를 다른 DB가 사용한다면 그 DB에 연결하기 전에 Compose의 호스트 쪽 포트를 `5433`으로 바꾸고 아래처럼 이 터미널에 연결 주소를 지정합니다.

```powershell
$env:CARDS_DATABASE_URL = 'postgresql://learner:cards-local-only@127.0.0.1:5433/cards'
```

이전 단계에서 옮긴 카드가 남아 있으면 이 단계에서는 그대로 사용합니다. 중간부터 시작하고 SQLite 카드도 없다면 `.\.venv\Scripts\python.exe seed_sqlite.py`로 파일을 먼저 만듭니다.

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --port 8000
```

브라우저에서 http://127.0.0.1:8000/ 와 http://127.0.0.1:8000/docs 를 엽니다. 서버를 멈추려면 터미널에서 Ctrl+C를 누릅니다.

목록이 비어 있으면 다른 터미널에서 `.\.venv\Scripts\python.exe migrate.py`를 실행하거나 브라우저에서 ‘카드 등록 화면 열기’를 누르고 카드를 추가합니다. 첫 화면으로 돌아가 새로고침합니다. 브라우저 페이지 소스 보기에서 카드 제목을 찾아봅니다. `templates/cards.html`의 Jinja 반복으로 제목·시간·설명이 먼저 HTML에 채워지고, Alpine은 각 버튼의 `open` 상태를 다룹니다. `/register`는 11강에서 만든 카드 입력 화면이며 `/api/lessons`에서도 같은 데이터를 읽을 수 있습니다.
