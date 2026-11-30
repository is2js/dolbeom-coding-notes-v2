// Objects, labels and direction belong to individual sections. Types are reused
// as a visual vocabulary, like recurring props in successive classroom shots.
const item=(spec,label)=>({spec,label});
const scene=(title,caption,objects,verbs=[],layout='flow')=>({title,caption,objects,verbs,layout});
export const I=item;
export const book={
  'alpine-cards': {
    topic:scene('브라우저 안에 있는 카드','화면에 표시할 내용과 버튼의 상태를 따로 읽습니다.',[I('file:config','카드 목록'),I('laptop:two','브라우저'),I('switch:on','펼침 상태')],['표시','클릭']),
    case:scene('08강에서 만든 두 장','같은 HTML을 열면 윈도우 터미널 카드와 Git 카드가 보입니다.',[I('folder','git-practice'),I('laptop:two','나의 강의 카드')],['열기']),
    fields:scene('데이터 한 묶음이 카드 한 장','title · minutes · description이 제목·시간·설명을 채웁니다.',[I('file:config','lesson'),I('card:fields','Git · 25분')],['값 연결']),
    toggle:scene('카드마다 따로 여는 설명','한 장의 버튼을 누르면 해당 카드의 open 값만 바뀝니다.',[I('switch:off','open = false'),I('card:open','설명 펼침'),I('switch:on','open = true')],['클릭','상태 확인']),
    recap:scene('내용을 바꾸는 일, 펼치는 일','데이터를 고치면 글이 바뀌고 버튼을 누르면 보이는 범위가 바뀝니다.',[I('card:pair','카드 두 장'),I('switch:on','각 카드의 open')],['상태 분리'])
  },
  pycharm:{
    topic:scene('같은 프로젝트, Python 작업대','기존 폴더에서 파일을 열고 Python 실행을 따라갑니다.',[I('folder','실습 폴더'),I('laptop:edit','PyCharm'),I('keyboard','VS Code 키맵')],['열기','조작']),
    case:scene('폴더는 그대로 열기','PyCharm에서 기존 프로젝트 폴더를 선택합니다.',[I('folder','git-practice'),I('laptop:edit','프로젝트 열기')],['Open']),
    environment:scene('프로젝트의 Python 고르기','PyCharm의 인터프리터를 이 폴더의 가상환경에 연결합니다.',[I('file:python','Python'),I('folder','.venv'),I('laptop:edit','인터프리터')],['환경 생성','선택']),
    keymap:scene('익숙한 키로 원하는 곳 찾기','VS Code 키맵으로 파일·내용·정의 위치를 찾아봅니다.',[I('keyboard','VS Code 키맵'),I('lens','파일과 내용 찾기')],['검색']),
    debug:scene('실행이 멈추는 한 줄','중단점을 찍고 디버그로 실행해 그 시점의 값을 살펴봅니다.',[I('laptop:debug','중단점'),I('lens','변숫값 확인')],['일시 정지']),
    recap:scene('편집에서 실행까지','파일을 고른 뒤 코드를 실행하고 멈춘 지점에서 값을 확인합니다.',[I('keyboard','파일 찾기'),I('file:python','Python 파일'),I('laptop:debug','실행과 확인')],['선택','실행'])
  },
  fastapi:{
    topic:scene('카드 한 장의 왕복','브라우저의 카드가 API를 거쳐 서버 메모리에 도착합니다.',[I('laptop:two','브라우저'),I('rack','FastAPI'),I('chip','메모리')],['POST','저장']),
    case:scene('클릭한 카드가 서버로','카드 내용을 브라우저 밖의 Python 프로세스에 보냅니다.',[I('card:open','Git 카드'),I('rack','FastAPI 서버')],['POST']),
    boot:scene('로컬 서버를 처음 켜기','가상환경의 Python으로 FastAPI를 실행하고 브라우저로 접속합니다.',[I('laptop:shell','터미널'),I('rack','127.0.0.1:8000'),I('globe','브라우저')],['실행','접속 주소']),
    post:scene('POST로 한 장 저장하기','JSON 본문을 읽은 FastAPI가 카드에 ID를 붙여 딕셔너리에 담습니다.',[I('card:open','전송할 카드'),I('chip','Python dict')],['POST']),
    'get-restart':scene('새로고침과 서버 재시작','브라우저는 서버에 다시 묻고, 서버 프로세스가 끝나면 메모리는 비워집니다.',[I('laptop:two','GET 요청'),I('chip','서버 메모리'),I('rack:off','재시작하면 초기화')],['조회','프로세스 종료']),
    recap:scene('같은 경로, 다른 요청','POST로 보낸 카드를 GET으로 다시 읽습니다.',[I('laptop:two','브라우저'),I('rack','/api/lessons')],['POST','GET'],'roundtrip')
  },
  sqlite:{
    topic:scene('종료 뒤에도 남는 데이터','서버는 SQLite 파일에 쓰고 같은 파일에서 다시 읽습니다.',[I('rack','FastAPI'),I('file:sqlite','SQLite 파일'),I('table','lessons 표')],['열기','조회']),
    case:scene('메모리에서 디스크 파일로','서버 프로세스가 끝나도 DB 파일은 작업 폴더에 남습니다.',[I('chip','서버 메모리'),I('file:sqlite','cards.sqlite3')],['저장 위치']),
    table:scene('필드가 표의 열이 되기까지','카드 한 장은 lessons 테이블의 행 하나로 들어갑니다.',[I('card:fields','카드의 필드'),I('table','lessons 테이블')],['한 행']),
    'save-read':scene('같은 API에서 쓰고 읽기','등록 요청은 INSERT, 목록 요청은 SELECT를 실행합니다.',[I('rack','같은 API'),I('file:sqlite','SQLite 파일')],['INSERT','SELECT'],'roundtrip'),
    restart:scene('서버를 다시 켜서 확인하기','기존 DB 파일을 다시 열면 추가했던 카드가 그대로 보입니다.',[I('rack:off','서버 종료'),I('file:sqlite','남아 있는 파일'),I('laptop:two','재실행 후 조회')],['보관','다시 읽기']),
    recap:scene('파일 안에 남는 한 행','카드 제목을 조회해 브라우저에 표시한 데이터와 대조합니다.',[I('file:sqlite','SQLite'),I('table','저장된 행'),I('card:open','보이는 카드')],['SELECT','표시'])
  },
  docker:{
    topic:scene('이미지에서 컨테이너까지','이미지는 실행 재료이고, 컨테이너는 그 이미지로 만든 실행 환경입니다.',[I('layers','이미지'),I('box','컨테이너')],['실행']),
    case:scene('DB 프로그램의 실행 환경','개발 PC에서 분리된 컨테이너 안에 서비스를 띄웁니다.',[I('laptop:shell','개발 PC'),I('box:open','컨테이너 안')],['docker']),
    setup:scene('Windows에서 Docker 준비하기','WSL 2와 Docker Desktop을 확인하고 터미널에서 엔진에 연결합니다.',[I('laptop:shell','PowerShell'),I('layers','WSL 2'),I('rack','Docker 엔진')],['확인','엔진 연결']),
    container:scene('이미지로 첫 컨테이너 실행하기','이미지를 받아 컨테이너를 실행하고 출력 메시지를 확인합니다.',[I('layers','hello-world'),I('box:open','컨테이너'),I('laptop:shell','실행 로그')],['run','출력']),
    'compose-map':scene('접속 포트와 보관 공간','포트는 컨테이너로 들어가는 주소이고 볼륨은 데이터를 보관합니다.',[I('globe','로컬 포트'),I('box:open','DB 컨테이너'),I('db:volume','이름 있는 볼륨')],['포트 연결','저장']),
    recap:scene('Compose로 실행 방법 기록하기','서비스·포트·볼륨 설정을 파일에 모아 같은 환경을 다시 띄웁니다.',[I('file:compose','compose.yaml'),I('box','서비스'),I('db:volume','볼륨')],['설정 적용','연결'])
  },
  postgres:{
    topic:scene('저장소를 옮겨도 같은 카드','SQLite의 행을 PostgreSQL로 옮겨 같은 카드 화면에 표시합니다.',[I('file:sqlite','SQLite'),I('db:pg','PostgreSQL'),I('laptop:two','같은 카드 화면')],['이전','조회']),
    case:scene('파일 DB에서 서버 DB로','직접 추가한 카드까지 PostgreSQL의 테이블로 가져옵니다.',[I('file:sqlite','cards.sqlite3'),I('db:pg','PostgreSQL')],['행 옮기기']),
    connect:scene('실행 중인 DB에 접속하기','FastAPI는 로컬로 공개한 포트로 PostgreSQL에 연결합니다.',[I('rack','FastAPI'),I('box:open','DB 컨테이너')],['5432']),
    migrate:scene('양쪽의 수와 제목 대조하기','이전 스크립트를 실행한 뒤 같은 행이 들어갔는지 살펴봅니다.',[I('file:sqlite','원본 행'),I('file:python','migrate.py'),I('db:pg','이전된 행')],['읽기','저장']),
    persistence:scene('컨테이너를 다시 만들어도','같은 볼륨을 연결하면 새 컨테이너에서도 기록한 카드가 보입니다.',[I('box','기존 컨테이너'),I('db:volume','보존한 볼륨'),I('box:open','새 컨테이너')],['보관','재연결']),
    recap:scene('같은 버튼으로 새 DB 확인','같은 API를 통해 PostgreSQL에 카드를 추가하고 목록에서 다시 찾습니다.',[I('card:open','새 카드'),I('db:pg','PostgreSQL')],['등록','조회'],'roundtrip')
  },
  'db-tools':{
    topic:scene('같은 카드가 저장된 자리','두 데이터 소스를 IDE에 연결해 표의 행을 직접 살펴봅니다.',[I('file:sqlite','파일 DB'),I('laptop:table','PyCharm'),I('db:pg','서버 DB')],['연결','연결'],'compare'),
    case:scene('화면의 Git 카드를 DB에서 찾기','수강생에게 보이는 카드가 데이터베이스에서 어떤 행인지 찾아봅니다.',[I('card:open','브라우저의 Git'),I('table','표에서 찾은 Git')],['대조']),
    sources:scene('두 가지 데이터 소스','SQLite는 파일 경로로, PostgreSQL은 접속 정보로 엽니다.',[I('folder','SQLite 파일 경로'),I('laptop:table','Database 창'),I('db:pg','서버 접속 정보')],['연결','연결'],'compare'),
    query:scene('SQL로 원하는 열 읽기','두 연결에서 SELECT를 실행해 제목과 강의 시간을 읽습니다.',[I('laptop:query','SQL 콘솔'),I('table','쿼리 결과')],['SELECT']),
    compare:scene('새 카드는 어느 쪽에 있을까?','이전 뒤 PostgreSQL에 추가한 카드는 그 DB에서만 조회됩니다.',[I('file:sqlite','이전 시점의 SQLite'),I('lens','카드 제목 대조'),I('db:pg-new','새 카드가 있는 DB')],['조회','조회'],'compare'),
    recap:scene('접속해서 직접 확인하기','데이터 소스를 선택하고 쿼리 결과와 화면을 나란히 봅니다.',[I('db:pg','데이터 소스'),I('table','SELECT 결과'),I('card:open','강의 카드')],['조회','대조'])
  },
  jinja:{
    topic:scene('서버가 완성한 HTML','DB에서 읽은 값을 서버 템플릿에 넣어 완성된 카드 페이지를 보냅니다.',[I('db:pg','저장한 값'),I('file:template','Jinja2'),I('laptop:two','카드 화면')],['데이터','HTML']),
    case:scene('카드 제목이 이미 들어 있는 HTML','브라우저가 받은 페이지 소스 안에서 Git 제목을 찾아봅니다.',[I('file:html','서버의 HTML 응답'),I('laptop:source','페이지 소스 보기')],['확인']),
    context:scene('서버의 데이터를 템플릿에','FastAPI가 조회한 lessons 목록을 템플릿의 context에 넣습니다.',[I('db:pg','lessons 목록'),I('rack','FastAPI'),I('file:template','템플릿 context')],['조회','전달']),
    loop:scene('행마다 한 장의 카드 만들기','서버에서 for 반복문과 출력 표현식으로 카드 HTML을 만듭니다.',[I('table','여러 행'),I('file:template','for · {{ }}'),I('card:pair','완성된 카드')],['반복','채우기']),
    'toggle-source':scene('내용은 서버, 펼침은 브라우저','HTML에는 제목과 설명이 들어 있고 각 버튼은 Alpine의 open 값을 바꿉니다.',[I('file:html','완성된 HTML'),I('laptop:two','브라우저'),I('switch:on','Alpine · open')],['응답','클릭']),
    recap:scene('한 장의 카드가 도착하는 길','PostgreSQL에서 찾은 값이 Jinja를 거쳐 브라우저의 카드가 됩니다.',[I('db:pg','카드 한 행'),I('output','서버 렌더링'),I('card:open','설명 펼치기')],['조합','전달'])
  }
};
