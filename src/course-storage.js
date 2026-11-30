import { COURSE_IDS, safeRead, safeWrite } from './course.js';
import { convertLegacyCourse } from './volume-content.js';
import { buildLessonFlow, normalizeBackendPage } from './lesson-flow.js';

// Both courses run on is2js.github.io, so even recovery and migration keys must stay volume-specific.
const prefix = 'dolbeom.backend.v2.';
export const COURSE_STORAGE = Object.fromEntries(Object.entries({
  draft: 'course', recovery: 'working', previousDismissed: 'old-draft-dismissed',
  progress: 'completed', previewVisits: 'visits', last: 'location', paused: 'pause',
}).map(([key, suffix]) => [key, prefix + suffix]));

export function migrateCourse(value, baseCourse) {
  if (value?.schemaVersion === 1) return value;
  return convertLegacyCourse(value, baseCourse);
}

export function readCourseDrafts(storage, { baseCourse } = {}) {
  const stored = safeRead(storage, COURSE_STORAGE.draft);
  const recovery = safeRead(storage, COURSE_STORAGE.recovery);
  if (stored || recovery || safeRead(storage, COURSE_STORAGE.previousDismissed)) return { stored, recovery };
  const previous = safeRead(storage, prefix + 'draft');
  if (!previous?.course) return {};
  try {
    const course = convertLegacyCourse(previous.course, baseCourse);
    return { recovery: { course, dirty: true, baseRevision: previous.revision || null } };
  } catch {
    // Keep an invalid/incomplete author draft downloadable; never write it over the canonical file.
    return { legacyDraft: previous.course };
  }
}

// The first publication used a per-section completion map. Accept it as visited
// sections, promoting only fully completed topics to the shared UI's completion state.
export function readLearningState(storage, course) {
  const legacy = safeRead(storage, prefix + 'progress', {});
  const visits = {};
  const completed = [];
  for (const lesson of course.lessons) {
    const pages = buildLessonFlow(lesson);
    const touched = pages.filter(page => legacy?.[lesson.id + '/' + (page.section?.id ?? page.id)] === true);
    if (touched.length) visits[lesson.id] = touched.map(page => page.id);
    if (touched.length === pages.length) completed.push(lesson.id);
  }
  const visitsSaved = safeRead(storage, COURSE_STORAGE.previewVisits);
  const completedSaved = safeRead(storage, COURSE_STORAGE.progress);
  if (!visitsSaved && Object.keys(visits).length) safeWrite(storage, COURSE_STORAGE.previewVisits, visits);
  if (!completedSaved && completed.length) safeWrite(storage, COURSE_STORAGE.progress, completed);
  const saved = safeRead(storage, COURSE_STORAGE.last) || safeRead(storage, prefix + 'last');
  const lastTopic = Array.isArray(saved) ? saved[0] : saved?.lessonId;
  const lastSection = Array.isArray(saved) ? saved[1] : saved?.pageId;
  const lesson = course.lessons.find(item => item.id === lastTopic) || course.lessons[0];
  const page = normalizeBackendPage(lesson, lastSection);
  return {
    completed: Array.isArray(completedSaved) ? completedSaved.filter(id => COURSE_IDS.includes(id)) : completed,
    visits: visitsSaved && typeof visitsSaved === 'object' && !Array.isArray(visitsSaved) ? visitsSaved : visits,
    last: { lessonId: lesson.id, pageId: buildLessonFlow(lesson).some(item => item.id === page) ? page : 'case' },
  };
}
