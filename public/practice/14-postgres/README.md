# 14강 · Docker의 PostgreSQL로 카드 옮기기

`.venv`가 아직 없다면 `py -3 -m venv .venv`로 만듭니다. 이 프로젝트에서는 Python 3.10 이상을 사용합니다.

```powershell
docker compose up -d db
docker compose ps
```

`db` 상태가 `healthy`가 될 때까지 잠시 기다립니다. 호스트는 `127.0.0.1`, 포트는 `5432`, DB 이름은 `cards`, 사용자는 `learner`, 로컬 실습 암호는 `cards-local-only`입니다. 5432를 다른 DB가 사용한다면 그 DB에 연결하기 전에 Compose의 호스트 쪽 포트를 `5433`으로 바꾸고 아래처럼 이 터미널에 연결 주소를 지정합니다.

```powershell
$env:CARDS_DATABASE_URL = 'postgresql://learner:cards-local-only@127.0.0.1:5433/cards'
```

12강에서 직접 만든 `cards.sqlite3`를 그대로 씁니다. 처음 합류했고 파일이 없다면 `.\.venv\Scripts\python.exe seed_sqlite.py`로 예시 두 장을 만듭니다.

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe migrate.py
.\.venv\Scripts\python.exe migrate.py
```

두 번째 실행에서 ‘새로 옮긴 카드 0장’인지 확인합니다. 같은 번호에 서로 다른 내용이 있다면 충돌을 알리고 이번 복사를 되돌립니다. SQLite 원본은 읽기 전용으로 엽니다.

```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --port 8000
```

브라우저 http://127.0.0.1:8000/ 에서 기존 카드를 확인하고 새 카드를 한 장 보냅니다. 서버를 Ctrl+C로 멈춘 다음 아래 명령으로 컨테이너를 재생성합니다.

```powershell
docker compose down
docker compose up -d db
docker compose ps
```

상태가 healthy가 되면 서버를 다시 켜고 카드가 남았는지 확인합니다. 이름 있는 볼륨은 다음 실행에서도 재사용됩니다. `down -v`는 연습 데이터를 지우므로 사용하지 않습니다.
