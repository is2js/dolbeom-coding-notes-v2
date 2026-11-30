# 돌범이 풀어주는 백엔드 첫 실습 · 강의 노트 2

1편 08강에서 완성한 ‘윈도우 터미널 30분’과 ‘Git 25분’ 카드로 시작합니다. 같은 카드가 브라우저를 떠나 FastAPI 메모리, SQLite 파일, PostgreSQL 테이블에 저장되고 마지막에는 Jinja2가 만든 HTML로 돌아옵니다.

[2편 GitHub Pages](https://is2js.github.io/dolbeom-coding-notes-v2/) · [1편 08강](https://is2js.github.io/dolbeom-coding-notes/#/lesson/web/case) · [실습 파일과 ZIP](public/practice/README.md)

| 강의 | 실습 |
| --- | --- |
| 09 | Alpine.js 카드의 데이터와 펼침 상태 구분 |
| 10 | PyCharm 설치, Python 가상환경, VS Code 키맵과 디버거 |
| 11 | 카드 POST → FastAPI 딕셔너리 → GET |
| 12 | SQLite에 저장하고 서버 재시작 |
| 13 | Windows에서 Docker와 Compose 익히기 |
| 14 | SQLite 카드를 PostgreSQL로 옮기고 Docker 볼륨 확인 |
| 15 | PyCharm 또는 터미널에서 같은 행 조회 |
| 16 | Jinja2로 카드 HTML 렌더링, Alpine으로 펼침 |

## 학습과 발표

Pages에서 강의와 완성 카드 미리보기를 엽니다. 실제 API와 DB는 Windows의 실습 폴더에서 실행합니다. 강의마다 이전 단계의 시작본과 해당 단계 완성본을 다운로드할 수 있습니다. 직접 작성한 파일은 보관하고 ZIP은 비교용 폴더에 풉니다.

강의에서 **P**로 현재 소주제의 발표를 시작하거나 종료합니다. 발표의 이전·다음은 **← / →**, 전체 화면은 **F**입니다. 그림을 클릭하면 확대되고 Esc로 돌아옵니다. 각 절의 학습 완료와 마지막 방문은 2편 전용 브라우저 저장 키에 보관합니다.

## 운영자용 로컬 실행

Node.js 22.12 이상 또는 24에서 저장소 루트의 터미널로 실행합니다.

```powershell
npm ci
npm run dev
```

[로컬 강의](http://127.0.0.1:5189/)에서 소주제를 열고 우측의 **강의 편집**을 선택합니다. 마크다운 원문과 발표 요점을 바꾸면 미리보기와 로컬 `public/data/course.json`에 반영됩니다. 브라우저 초안과 원본 충돌은 화면에서 원하는 쪽을 고릅니다. 자동 저장 직전 파일은 `.course-backups`에 보관합니다. 주제 순서와 시간은 같은 JSON에서 편집할 수 있습니다. 게시 전에는 변경을 커밋하고 main에 push합니다.

```powershell
npm test
npm run check:content
npm run build
npm run check:dist
```

## 실습 코드와 배포

실습을 고치면 `python tests-python/package_practice.py`로 단계별 ZIP과 미리보기를 동기화합니다. 단계별 소스는 `public/practice`에 있습니다. Python 테스트는 `python -m unittest discover -s tests-python -v`로 실행합니다. PostgreSQL 테스트는 임시 테스트 DB를 가리키는 `CARDS_TEST_POSTGRES_URL`을 지정합니다.

GitHub Actions가 main 업데이트 시 실제 PostgreSQL 17을 실행해 메모리·SQLite·데이터 이전·서버 렌더링과 볼륨 보존을 검사하고, 정적 빌드를 Pages에 게시합니다. 공개 사이트에서 강의 수정, FastAPI 서버 실행, DB 쓰기는 로컬 실습으로 안내합니다.

## 그림과 강사 소개

`node scripts/generate-art.mjs`로 주제·소주제의 본 그림과 메뉴 썸네일을 다시 그립니다. 2편은 민트색 작업대 위에 브라우저, 서버 메모리, SQLite 파일, 컨테이너와 Jinja 템플릿을 구분해 배치합니다. 강사 소개·학력·논문·확인 링크와 사진은 1편 프로필에서 이어받았습니다.
