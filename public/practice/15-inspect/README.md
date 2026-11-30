# 15강 · 같은 카드를 PyCharm DB 창에서 확인하기

14강의 서버와 두 DB를 이어서 사용합니다. 처음 합류한다면 아래처럼 준비합니다.

`.venv`가 아직 없다면 `py -3 -m venv .venv`로 만듭니다. 이 프로젝트에서는 Python 3.10 이상을 사용합니다.

```powershell
docker compose up -d db
docker compose ps
```

`db` 상태가 `healthy`가 될 때까지 잠시 기다립니다. 호스트는 `127.0.0.1`, 포트는 `5432`, DB 이름은 `cards`, 사용자는 `learner`, 로컬 실습 암호는 `cards-local-only`입니다. 5432를 다른 DB가 사용한다면 그 DB에 연결하기 전에 Compose의 호스트 쪽 포트를 `5433`으로 바꾸고 아래처럼 이 터미널에 연결 주소를 지정합니다.

```powershell
$env:CARDS_DATABASE_URL = 'postgresql://learner:cards-local-only@127.0.0.1:5433/cards'
```

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe seed_sqlite.py
.\.venv\Scripts\python.exe migrate.py
```

PyCharm Pro 또는 체험판에서 View → Tool Windows → Database를 엽니다. SQLite 데이터 소스에 `cards.sqlite3` 파일을 지정합니다. PostgreSQL 데이터 소스에는 위 접속 정보를 입력합니다. 필요한 JDBC 드라이버를 내려받고 연결을 테스트합니다. 양쪽 SQL 콘솔에서 `cards.sql`의 내용을 실행해 id와 제목을 읽습니다. PostgreSQL에 따로 추가한 행은 해당 DB에서만 보입니다.

무료 기본판에서는 터미널로 두 결과를 확인합니다.

```powershell
.\.venv\Scripts\python.exe inspect_sqlite.py
docker compose exec db psql -U learner -d cards -c "SELECT id, title, minutes, description FROM lessons ORDER BY id;"
```
