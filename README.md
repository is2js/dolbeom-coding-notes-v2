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

강의에서 **P**를 누르면 읽던 절에서 발표가 시작됩니다. 발표 중 **P**를 다시 누르면 현재 발표 중인 절의 본문으로 돌아옵니다. **F**는 전체화면을 전환합니다. 전체화면에서 **P**로 발표를 종료해도 전체화면이 유지됩니다. **Esc**는 열린 그림·본문·재현 창을 닫거나 발표의 전체화면을 해제합니다. 발표 이동은 **← / →**, 다음 장은 **Space**로도 가능합니다.

좌측 메뉴의 **진행**에서 주제별 위치와 학습 완료 수를 확인합니다. 주제 마지막 핵심 정리에서 **이 강의 학습 완료**를 누르면 완료 표시가 저장됩니다. 마지막 위치·진도·편집 초안은 2편 전용으로 보관합니다.

## 1편과 같은 화면을 유지하는 방법

홈·메뉴·강의·발표·편집기는 1편의 화면 구성과 조작을 따릅니다. 본문과 발표 요점은 `public/data/course.json`, 그림은 `public/art/`, 2편 색상은 `src/backend-theme.css`와 `tools/backend-palette.js`에서 관리합니다. 글꼴·크기·줄 간격을 조정할 때는 공통 스타일을 확인합니다.

두 저장소를 나란히 두고 2편에서 `npm run ui:check`를 실행하면 공통 UI 파일을 1편의 기록된 버전과 비교합니다. 1편을 업데이트한 뒤 `npm run ui:update`를 실행하면 공통 파일을 동기화하고, 강좌별 문구와 데이터가 들어가는 파일 중 검토가 필요한 변경을 출력합니다. 2편에서 공통 파일을 별도로 수정했다면 덮어쓰기 전에 동기화를 중단합니다. 배포된 사이트는 자체 정적 파일로 실행됩니다.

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

`node scripts/generate-art.mjs`로 주제·소주제의 본 그림과 메뉴 썸네일을 다시 그립니다. 민트색 메뉴 위에서 주제 카드는 연녹색으로, 현재 카드는 한 톤 짙은 녹색으로 보입니다. 설명 그림은 따뜻한 살구색 바탕, 본문은 옅은 연녹색 바탕을 사용합니다. 진행 영역의 제목과 게이지 채움은 진한 민트입니다. 그 아래 상세 영역에는 조금 밝은 민트 바탕에 흰 글자로 주제별 진행도를 표시합니다. 그림의 청록색 화살표는 브라우저·서버·DB 사이의 데이터 이동 방향을 나타냅니다. 강사 소개·학력·논문·확인 링크와 사진은 1편 프로필에서 이어받았습니다.
