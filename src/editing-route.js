// Editor addresses refer to stable content IDs, so titles and order may change.
export function editorAddress(lessonId, itemId = 'case') {
  return `#/editor/${lessonId}/${itemId}`;
}

export function selectEditorLesson(state, lessonId) {
  // Presenter previews reuse this lesson ID, so clear a previous lesson's step.
  if (state.lessonId !== lessonId) state.stepIndex = 0;
  state.lessonId = lessonId;
}

export function parseEditorRoute(hash, course, fallbackLessonId) {
  if (typeof hash !== 'string' || !/^#\/editor(?:\/|$)/.test(hash)) return null;
  const parts = hash.match(/^#\/editor(?:\/([a-z0-9_-]+)(?:\/([a-z0-9_-]+))?)?$/);
  const lessons = course?.lessons || [];
  const destination = parts?.[1];
  const lesson = lessons.find(item => item.id === destination)
    || lessons.find(item => item.id === fallbackLessonId) || lessons[0];
  if (!lesson) return null;
  const raw = parts?.[2];
  const requested = lesson.sections.some(section => section.id === raw) ? raw : raw?.replace(/^section-/, '');
  return { lessonId: lesson.id, itemId: requested === 'recap' || lesson.sections.some(section => section.id === requested) ? requested : 'case' };
}
