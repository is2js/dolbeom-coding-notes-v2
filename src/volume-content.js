export function convertLegacyCourse(legacy, canonical) {
  if (legacy?.schemaVersion === 1) return legacy;
  if (!Array.isArray(legacy?.lessons) || canonical?.schemaVersion !== 1) throw Error('복원할 2편 강의 형식을 확인해 주세요.');
  const result = JSON.parse(JSON.stringify(canonical));
  result.title = legacy.title ?? result.title;
  result.subtitle = legacy.subtitle ?? result.subtitle;
  const topics = new Map(result.lessons.map(lesson => [lesson.id, lesson]));
  result.lessons = legacy.lessons.map((old, index) => {
    const lesson = topics.get(old.id);
    if (!lesson || !Array.isArray(old.sections)) throw Error('복원할 주제와 소주제를 확인해 주세요.');
    lesson.number = index + 9;
    lesson.title = old.title;
    lesson.subtitle = old.summary;
    const first = old.sections.find(section => section.id === 'case');
    const last = old.sections.find(section => section.id === 'recap');
    if (!first || !last) throw Error('시작 사례 또는 핵심 정리를 찾을 수 없습니다.');
    lesson.case.title = first.title;
    lesson.case.body = first.body;
    lesson.case.presentationPoints = [...first.points];
    lesson.presentation.caseSummary = first.points.join(' ');
    lesson.recapTitle = last.title;
    lesson.closing = last.body;
    lesson.checklist = [...last.points];
    lesson.presentation.returnSummary = last.points.join(' ');
    const source = new Map(lesson.sections.map(section => [section.id, section]));
    const body = old.sections.filter(section => section.id !== 'case' && section.id !== 'recap');
    const total = old.minutes;
    const sameTimes = total === lesson.durationMinutes && body.length === source.size && body.every(s => source.has(s.id));
    lesson.durationMinutes = total;
    lesson.sections = body.map((s, i) => {
      const prev = source.get(s.id);
      const minutes = sameTimes ? prev.minutes :
        total >= body.length && Number.isInteger(total) ? Math.floor(total / body.length) + (i < total % body.length ? 1 : 0) : total / body.length;
      return { ...prev, id:s.id, title:s.title, body:s.body, presentationPoints:[...s.points], minutes, optional:false };
    });
    return lesson;
  });
  return result;
}
