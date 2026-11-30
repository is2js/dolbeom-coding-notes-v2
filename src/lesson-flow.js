export function buildLessonFlow(lesson) {
  if (!lesson) return [];
  return [
    { id: 'case', kind: 'case', title: '시작 사례' },
    ...(lesson.sections || []).filter(section => !section.optional).map(section => ({
      id: 'section-' + section.id, kind: 'section', title: section.title, section,
    })),
    { id: 'recap', kind: 'recap', title: lesson.recapTitle || '핵심 정리' },
  ];
}

export function lessonAddress(id, page = 'case') {
  return '#/lesson/' + encodeURIComponent(id) + '/' + encodeURIComponent(page || 'case');
}

// Public links from the first publication of volume two used bare section IDs.
// Accept both forms on entry, while preserving v1's section-* page model.
export function normalizeBackendPage(lesson, pageId) {
  if (lesson?.sections?.some(section => section.id === pageId && !section.optional)) return 'section-' + pageId;
  return pageId;
}

export function parseLessonRoute(hash, course, fallbackLessonId) {
  if (typeof hash !== 'string' || !/^#\/lesson(?:\/|$)/.test(hash)) return null;
  const lessons = Array.isArray(course?.lessons) ? course.lessons : [];
  const route = hash.match(/^#\/lesson(?:\/([a-z0-9_-]+)(?:\/([a-z0-9_-]+))?)?$/);
  const requestedId = route?.[1] || hash.match(/^#\/lesson\/([a-z0-9_-]+)(?:\/|$)/)?.[1];
  const requested = lessons.find(item => item.id === requestedId);
  const lesson = requested || lessons.find(item => item.id === fallbackLessonId) || lessons[0];
  if (!lesson) return null;
  const pageId = normalizeBackendPage(lesson, requested && route?.[2]);
  return { lessonId: lesson.id, pageId: buildLessonFlow(lesson).some(p => p.id === pageId) ? pageId : 'case' };
}

export function getRelatedSteps(lesson, page) {
  if (!lesson || (typeof page !== 'string' && page?.kind !== 'section')) return [];
  const pageId = typeof page === 'string' ? page : page.id;
  const section = lesson.sections.find(item => !item.optional && 'section-' + item.id === pageId);
  if (!section) return [];
  return (lesson.steps || []).flatMap((step,index) => step.sectionId === section.id ? [{step,index}] : []);
}
