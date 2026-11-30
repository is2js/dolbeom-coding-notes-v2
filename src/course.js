export const outcomes = [
  ['Python 프로젝트를 실행합니다.', 'PyCharm에서 가상환경을 선택하고 FastAPI 서버를 켭니다.'],
  ['카드 데이터를 주고받습니다.', '브라우저에서 카드를 보내고 서버가 돌려준 값을 확인합니다.'],
  ['데이터를 보관하고 옮깁니다.', 'SQLite에 저장한 카드를 Docker로 실행한 PostgreSQL로 옮깁니다.'],
  ['화면에 보이는 값을 DB에서 찾습니다.', 'PyCharm 또는 터미널에서 내가 만든 카드 한 행을 조회합니다.'],
  ['서버와 브라우저의 역할을 나눕니다.', 'Jinja2로 카드 목록을 렌더링하고 Alpine.js로 펼침 버튼을 완성합니다.'],
];

export const stages = {
  'alpine-cards': ['09-start', 'Alpine.js'], pycharm: ['10-pycharm', 'PyCharm'],
  fastapi: ['11-memory', 'FastAPI'], sqlite: ['12-sqlite', 'SQLite'],
  docker: ['13-docker', 'Docker'], postgres: ['14-postgres', 'PostgreSQL'],
  'db-tools': ['15-inspect', 'Database'], jinja: ['16-template', 'Jinja2'],
};
const validText = value => typeof value === 'string' && value.trim().length > 0;
const validId = value => typeof value === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value);

export function validateCourse(course) {
  if (!validText(course?.title) || !Array.isArray(course.lessons) || !course.lessons.length)
    throw Error('강의 제목과 목차가 필요합니다.');
  const topics = new Set();
  for (const lesson of course.lessons) {
    if (!Object.hasOwn(stages, lesson.id) || topics.has(lesson.id) || !validText(lesson.title)
        || !validText(lesson.summary) || !Number.isInteger(lesson.number) || !(lesson.minutes > 0))
      throw Error('주제 번호·제목·시간을 확인해 주세요.');
    topics.add(lesson.id);
    const ids = new Set();
    if (!Array.isArray(lesson.sections) || lesson.sections.at(0)?.id !== 'case' || lesson.sections.at(-1)?.id !== 'recap')
      throw Error('각 주제는 시작 사례와 핵심 정리가 필요합니다.');
    for (const section of lesson.sections) {
      if (!validId(section.id) || ids.has(section.id) || !validText(section.title) || !validText(section.body)
        || !Array.isArray(section.points) || !section.points.length || !section.points.every(validText))
        throw Error('소주제의 제목·본문·발표 요점을 확인해 주세요.');
      ids.add(section.id);
    }
  }
  return course;
}

export function readRoute(hash, course, allowEditor) {
  const [requested, topicId, sectionId] = hash.replace(/^#\/?/, '').split('/');
  const lesson = course.lessons.find(item => item.id === topicId) || course.lessons[0];
  const page = ['lesson','present', ...(allowEditor ? ['editor'] : [])].includes(requested) ? requested : 'home';
  const section = lesson.sections.find(item => item.id === sectionId) || lesson.sections[0];
  return { page, lesson, section, intro: page === 'present' && sectionId === 'intro' };
}

export const route = (page, lesson, section = 'case') => '#/' + [page,lesson,section].join('/');
export const storagePrefix = 'dolbeom.backend.v2.';
export function storageGet(key, fallback) {
  try {return JSON.parse(localStorage.getItem(storagePrefix + key)) ?? fallback;} catch {return fallback;}
}
export function storageSet(key, value) {
  try {localStorage.setItem(storagePrefix + key, JSON.stringify(value)); return true;} catch {return false;}
}
