"""Run from the repository root after changing lesson examples."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from jinja2 import Environment, FileSystemLoader, select_autoescape

PRACTICE = Path(__file__).resolve().parents[1] / "public/practice"
STAGES = ("09-start", "10-pycharm", "11-memory", "12-sqlite", "13-docker",
          "14-postgres", "15-inspect", "16-template")
INCLUDE_SUFFIX = {".py", ".html", ".sql", ".txt", ".md", ".yaml"}


def examples(stage):
    return sorted(path for path in stage.rglob("*")
                  if path.is_file() and path.suffix in INCLUDE_SUFFIX
                  and all(not part.startswith(".") for part in path.relative_to(stage).parts))


def build():
    for name in STAGES:
        stage = PRACTICE / name
        with ZipFile(PRACTICE / "downloads" / f"{name}.zip", "w") as archive:
            for path in examples(stage):
                info = ZipInfo(path.relative_to(stage).as_posix(), (2020, 1, 1, 0, 0, 0))
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                payload = path.read_bytes().replace(b"\r\n", b"\n")
                archive.writestr(info, payload, compress_type=ZIP_DEFLATED)

    template = Environment(
        loader=FileSystemLoader(PRACTICE / "16-template/templates"),
        autoescape=select_autoescape(["html"]),
    ).get_template("cards.html")
    cards = [
        {"id": 1, "title": "윈도우 터미널", "minutes": 30, "description": "폴더를 확인하고 탐색기와 오갑니다."},
        {"id": 2, "title": "Git", "minutes": 25, "description": "변경을 확인하고 기록합니다."},
    ]
    html = template.render(lessons=cards)
    html = html.replace('<script src="https://cdn.tailwindcss.com/3.4.17"></script>',
                        '<link rel="stylesheet" href="./preview.css">')
    html = html.replace('https://cdn.jsdelivr.net/npm/alpinejs@3.14.9/dist/cdn.min.js', './alpine.js')
    html = html.replace('href="/register">카드 등록 화면 열기',
                        'href="../downloads/16-template.zip" download>내 PC에서 실행할 16강 실습 파일')
    html = html.replace('<h1 ', '<p>16강 완성 화면 미리보기 · 예시 카드 2장</p>\n    <h1 ', 1)
    clean_html = "\n".join(line.rstrip() for line in html.splitlines()).rstrip() + "\n"
    (PRACTICE / "preview/index.html").write_text(clean_html, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    build()
