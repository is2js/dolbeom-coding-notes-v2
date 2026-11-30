"""Run with: python -m unittest discover -s tests-python
Set CARDS_TEST_POSTGRES_URL to a disposable test database for the PostgreSQL exercise.
"""
import json
import os
from pathlib import Path
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import time
import unittest
from contextlib import closing, contextmanager
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
from uuid import uuid4
from zipfile import ZipFile

from package_practice import PRACTICE, STAGES, examples

GIT = {"title": "Git", "minutes": 25, "description": "변경을 확인하고 기록합니다."}
MY_CARD = {"title": "나의 <카드>", "minutes": 18, "description": "내가 추가한 데이터"}
SERVER = """
from pathlib import Path
import uvicorn

config = uvicorn.Config("main:app", host="127.0.0.1", port=0, log_level="warning")
with config.bind_socket() as sock:
    Path("port.txt").write_text(str(sock.getsockname()[1]))
    uvicorn.Server(config).run(sockets=[sock])
"""


def request(url, data=None):
    if data is not None:
        url = Request(url, data=json.dumps(data).encode(),
                      headers={"Content-Type": "application/json"}, method="POST")
    with urlopen(url, timeout=3) as response:
        text = response.read().decode()
        if response.headers.get_content_type() == "application/json":
            return json.loads(text)
        return text


@contextmanager
def server(folder, env=None):
    port_file = folder / "port.txt"
    port_file.unlink(missing_ok=True)
    with tempfile.TemporaryFile() as log:
        process = subprocess.Popen([sys.executable, "-c", SERVER], cwd=folder, env=env,
                                   stdout=log, stderr=log)
        try:
            for _ in range(200):
                if process.poll() is not None:
                    log.seek(0)
                    raise RuntimeError(log.read().decode(errors="replace"))
                if port_file.is_file() and (port := port_file.read_text().strip()):
                    url = f"http://127.0.0.1:{port}"
                    try:
                        request(url + "/openapi.json")
                        break
                    except (URLError, TimeoutError):
                        pass
                time.sleep(.1)
            else:
                raise RuntimeError("FastAPI startup timed out")
            yield url
        finally:
            if process.poll() is None:
                process.terminate()
            process.wait(timeout=15)


class PracticeTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.folder = Path(self.temp.name)

    def stage(self, name):
        shutil.copytree(PRACTICE / name, self.folder, dirs_exist_ok=True)

    def test_archives_match_published_sources(self):
        for name in STAGES:
            with self.subTest(stage=name), ZipFile(PRACTICE / "downloads" / f"{name}.zip") as archive:
                stage = PRACTICE / name
                paths = examples(stage)
                self.assertEqual(set(archive.namelist()), {p.relative_to(stage).as_posix() for p in paths})
                for path in paths:
                    self.assertEqual(archive.read(path.relative_to(stage).as_posix()),
                                     path.read_bytes().replace(b"\r\n", b"\n"))

    def test_memory_and_sqlite_restart(self):
        self.stage("11-memory")
        with server(self.folder) as url:
            self.assertEqual(request(url + "/api/lessons"), [])
            self.assertIn("Git 카드 보내기", request(url + "/"))
            card = request(url + "/api/lessons", GIT)
            self.assertEqual(card, {"id": 1, **GIT})
            self.assertEqual(request(url + "/api/lessons"), [card])
            with self.assertRaises(HTTPError) as invalid:
                request(url + "/api/lessons", {**GIT, "minutes": 0})
            self.assertEqual(invalid.exception.code, 422)
        with server(self.folder) as url:
            self.assertEqual(request(url + "/api/lessons"), [])
        self.stage("12-sqlite")
        with server(self.folder) as url:
            card = request(url + "/api/lessons", MY_CARD)
        with server(self.folder) as url:
            self.assertEqual(request(url + "/api/lessons"), [card])
        with closing(sqlite3.connect(self.folder / "cards.sqlite3")) as db:
            self.assertEqual(db.execute("SELECT title FROM lessons").fetchone()[0], MY_CARD["title"])

    @unittest.skipUnless(os.environ.get("CARDS_TEST_POSTGRES_URL"), "requires test PostgreSQL URL")
    def test_migration_postgres_restart_and_template(self):
        from psycopg import connect, sql
        from psycopg.conninfo import make_conninfo

        base_url = os.environ["CARDS_TEST_POSTGRES_URL"]
        schema = "course_test_" + uuid4().hex
        with connect(base_url, autocommit=True) as admin:
            admin.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(schema)))
            try:
                env = {**os.environ, "CARDS_DATABASE_URL": make_conninfo(base_url, options=f"-c search_path={schema}")}
                self.check_migration(env)
            finally:
                admin.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(schema)))

    def check_migration(self, env):
        self.stage("12-sqlite")
        with server(self.folder) as url:
            cards = [request(url + "/api/lessons", card) for card in [GIT, MY_CARD]]
        self.stage("14-postgres")

        def migrate():
            return subprocess.run([sys.executable, "migrate.py"], cwd=self.folder, env=env,
                                  stdout=subprocess.PIPE, stderr=subprocess.STDOUT)

        self.assertEqual(migrate().returncode, 0)
        self.assertEqual(migrate().returncode, 0)
        with server(self.folder, env) as url:
            self.assertEqual(request(url + "/api/lessons"), cards)
            third = request(url + "/api/lessons", {**GIT, "title": "셋째"})
            self.assertGreater(third["id"], cards[-1]["id"])
        # A partial migration may insert id 0 before hitting a collision at id 1.
        with closing(sqlite3.connect(self.folder / "cards.sqlite3")) as db, db:
            db.execute("INSERT INTO lessons VALUES (0, 'rollback', 5, 'rollback')")
            db.execute("UPDATE lessons SET title='conflicting' WHERE id=1")
        self.assertNotEqual(migrate().returncode, 0)
        self.stage("16-template")
        with server(self.folder, env) as url:
            self.assertEqual(request(url + "/api/lessons"), [*cards, third])
            html = request(url + "/")
            self.assertIn(">Git</h2>", html)
            self.assertIn("나의 &lt;카드&gt;", html)
            self.assertIn('aria-controls="detail-1"', html)
            self.assertIn('x-data="{ open: false }"', html)
            self.assertNotIn("x-for", html)
            self.assertIn("Git 카드 보내기", request(url + "/register"))


if __name__ == "__main__":
    unittest.main()
