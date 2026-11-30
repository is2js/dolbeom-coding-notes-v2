import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COURSE_STORAGE, readCourseDrafts, readLearningState } from '../src/course-storage.js';
import { parseEditorRoute } from '../src/editing-route.js';
import { presenterMethods } from '../src/presenter.js';

const course = JSON.parse(readFileSync(new URL('../public/data/course.json', import.meta.url)));

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test('기존 2편의 소주제 진도와 마지막 위치를 변환하며 초기화 후 복원하지 않는다', () => {
  const store = memoryStorage();
  const [first, second] = course.lessons;
  const firstPages = ['case', ...first.sections.map(section => section.id), 'recap'];
  const progress = Object.fromEntries(firstPages.map(id => [first.id + '/' + id, true]));
  const id = second.sections[0].id;
  progress[second.id + '/' + id] = true;
  store.setItem('dolbeom.backend.v2.progress', JSON.stringify(progress));
  store.setItem('dolbeom.backend.v2.last', JSON.stringify([second.id, id]));
  const state = readLearningState(store, course);
  assert.deepEqual(state.completed, [first.id]);
  assert.deepEqual(state.visits[second.id], ['section-' + id]);
  assert.deepEqual(state.last, { lessonId: second.id, pageId: 'section-' + id });
  store.setItem(COURSE_STORAGE.progress, '[]');
  store.setItem(COURSE_STORAGE.previewVisits, '{}');
  assert.deepEqual(readLearningState(store, course), { completed: [], visits: {}, last: state.last });
});

test('이전 편집기의 초안과 파일 수정 기준을 보존하고 이전·현재 편집 링크에서 같은 절을 연다', () => {
  const store = memoryStorage();
  const legacy = {
    title: '시험 원고',
    lessons: course.lessons.map(l => ({
      id: l.id, title: l.title, summary: l.subtitle, minutes: l.durationMinutes,
      sections: [
        { id: 'case', title: l.case.title, body: '강사의 이전 사례 초안', points: ['사례'] },
        ...l.sections.map(s => ({ id: s.id, title: s.title, body: s.body, points: ['본문'] })),
        { id: 'recap', title: '이전 핵심 정리', body: l.closing, points: l.checklist },
      ],
    })),
  };
  store.setItem('dolbeom.backend.v2.draft', JSON.stringify({course: legacy, revision: 'edited-file'}));
  const { recovery } = readCourseDrafts(store, {baseCourse: course});
  assert.equal(recovery.course.title, legacy.title);
  assert.equal(recovery.course.lessons[0].case.body, '강사의 이전 사례 초안');
  assert.equal(recovery.course.lessons[0].recapTitle, '이전 핵심 정리');
  assert.equal(recovery.baseRevision, 'edited-file');
  const first = course.lessons[0], id = first.sections[0].id;
  const prefix = '#/editor/' + first.id + '/';
  assert.deepEqual(parseEditorRoute(prefix + id, course), parseEditorRoute(prefix + 'section-' + id, course));
  assert.equal(parseEditorRoute(prefix + 'recap', course).itemId, 'recap');
});

test('F는 앱 전체화면을 전환하고 P는 전체화면을 유지한 채 원래 본문으로 복귀하며 Esc는 전체화면만 닫는다', async () => {
  const previous = globalThis.document;
  const doc = {fullscreenElement: null, async exitFullscreen() { this.fullscreenElement = null; }};
  const app = {async requestFullscreen() { doc.fullscreenElement = app; }};
  doc.getElementById = id => id === 'app' ? app : null;
  globalThis.document = doc;
  try {
    const lesson = course.lessons[0], section = lesson.sections[0];
    const state = {
      ...presenterMethods, route: 'present', lessonId: lesson.id, lesson,
      presentationPage: {kind:'section', id:'section-' + section.id, section},
      pausePresentationTimers() {}, persistPresentation() {},
      showLesson(lessonId, pageId) { this.route = 'learn'; this.position = [lessonId, pageId]; },
    };
    const press = key => state.handlePresentationKeys({ key, preventDefault() { this.defaultPrevented = true; } });
    press('f');
    assert.equal(doc.fullscreenElement, app);
    press('p');
    assert.equal(state.route, 'learn');
    assert.deepEqual(state.position, [lesson.id,'section-' + section.id]);
    assert.equal(doc.fullscreenElement, app);
    state.route = 'present';
    press('Escape');
    assert.equal(doc.fullscreenElement, null);
    assert.equal(state.route, 'present');
    press('F'); press('F');
    assert.equal(doc.fullscreenElement, null);
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
});
