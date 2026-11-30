import {
  buildPresentationPages, parsePresentationRoute, readPresentationSession, writePresentationSession,
  createDemoTimer, elapsedDemoMs, startDemoTimer, pauseDemoTimer, resetDemoTimer,
} from './presentation.js';
import { getRelatedSteps } from './lesson-flow.js';
import { isUpcomingLesson, UPCOMING_MESSAGE } from './upcoming-lesson.js';

let sessionStore = null;
const phaseNames = { intro: '강의 목표', case: '시작 사례', section: '핵심 개념', demo: '실전 예고', live: '실전 진행', recap: '복귀 정리' };

export function presenterState() {
  return {
    presentationPageId: 'case', presentationResume: null, demoTimers: {},
    presentationNow: Date.now(), rehearsalOpen: false, fullscreenActive: false,
  };
}

export const presenterMethods = {
  initPresentation() {
    try { sessionStore = window.sessionStorage; } catch { sessionStore = null; }
    const saved = readPresentationSession(sessionStore, this.course);
    this.presentationResume = saved;
    this.demoTimers = saved?.timers || {};
    let tick = null;
    const startClock = () => {
      if (tick !== null) return;
      tick = setInterval(() => { if (this.route === 'present') this.presentationNow = Date.now(); }, 1000);
    };
    startClock();
    window.addEventListener('pageshow', startClock);
    window.addEventListener('pagehide', () => {
      if (this.route === 'present') this.persistPresentation();
      clearInterval(tick); tick = null;
    });
    const refreshClock = () => { this.presentationNow = Date.now(); };
    window.addEventListener('focus', refreshClock);
    document.addEventListener('visibilitychange', refreshClock);
    document.addEventListener('fullscreenchange', () => { this.fullscreenActive = !!document.fullscreenElement; });
    document.addEventListener('keydown', event => this.handlePresentationKeys(event));
    this.$watch('rehearsalOpen', open => this.$nextTick(() => {
      const dialog = this.$refs.rehearsal;
      if (!dialog) return;
      if (open && !dialog.open) dialog.showModal();
      else if (!open && dialog.open) dialog.close();
    }));
  },
  readPresentationRoute(initial = false) {
    let destination = parsePresentationRoute(location.hash, this.course);
    if (!destination) return false;
    if (isUpcomingLesson(destination.lessonId)) {
      this.notify(UPCOMING_MESSAGE);
      destination = { lessonId: this.course.lessons[0].id, pageId: 'case' };
    }
    const moving = this.route !== 'present' || this.lessonId !== destination.lessonId || this.presentationPageId !== destination.pageId;
    const restoreLive = initial && this.presentationResume?.lessonId === destination.lessonId && this.presentationResume?.pageId === 'live';
    this.pausePresentationTimers(destination.pageId === 'live' ? destination.lessonId : null);
    if (this.lessonId !== destination.lessonId) this.stepIndex = 0;
    this.lessonId = destination.lessonId;
    this.presentationPageId = destination.pageId;
    this.route = 'present'; this.readerOpen = false; this.rehearsalOpen = false; this.drawer = false;
    this.presentationNow = Date.now();
    if (destination.pageId === 'live' && moving && !restoreLive) {
      this.demoTimers[this.lessonId] = startDemoTimer(this.demoTimers[this.lessonId] || createDemoTimer(), this.presentationNow);
    }
    const hash = `#/present/${this.lessonId}/${this.presentationPageId}`;
    if (location.hash !== hash) history.replaceState(null, '', hash);
    this.persistPresentation();
    document.title = `${this.lesson.shortTitle} · 발표 모드 · ${this.course.title} · 강의 노트 2`;
    this.focusPresentation();
    return true;
  },
  openPresentation(id = this.lessonId, pageId = null) {
    if (!this.course.lessons.some(lesson => lesson.id === id)) return;
    if (isUpcomingLesson(id)) { this.notify(UPCOMING_MESSAGE); return; }
    const resumed = this.presentationResume?.lessonId === id ? this.presentationResume.pageId : id === this.course.lessons[0].id ? 'intro' : 'case';
    const requestedPage = pageId || resumed;
    const lesson = this.course.lessons.find(item => item.id === id);
    const page = buildPresentationPages(lesson).some(item => item.id === requestedPage) ? requestedPage : 'case';
    this.readerOpen = false; this.rehearsalOpen = false; this.drawer = false;
    if (location.hash === `#/present/${id}/${page}`) this.readPresentationRoute();
    else location.hash = `/present/${id}/${page}`;
  },
  goPresentationPage(id) {
    if (!this.presentationPages.some(page => page.id === id)) return;
    if (location.hash !== `#/present/${this.lessonId}/${id}`) location.hash = `/present/${this.lessonId}/${id}`;
  },
  movePresentation(delta) {
    const target = this.presentationPageIndex + delta;
    if (target >= 0 && target < this.presentationPages.length) {
      this.goPresentationPage(this.presentationPages[target].id);
      return;
    }
    const index = this.course.lessons.findIndex(lesson => lesson.id === this.lessonId);
    const next = this.course.lessons[index + (delta < 0 ? -1 : 1)];
    if (next) this.openPresentation(next.id, delta < 0 ? 'recap' : 'case');
  },
  presentationAtBoundary(delta) {
    const index = this.course.lessons.findIndex(lesson => lesson.id === this.lessonId);
    return delta < 0 ? index === 0 && this.presentationPageIndex === 0
      : index === this.course.lessons.length - 1 && this.presentationPageIndex === this.presentationPages.length - 1;
  },
  presentationPhase(kind = this.presentationPage?.kind) { return phaseNames[kind] || '시작 사례'; },
  presentationTitle() {
    const page = this.presentationPage;
    if (page?.kind === 'section') return page.section.title;
    if (page?.kind === 'case') return this.lesson.case.title;
    if (page?.kind === 'recap') return this.lesson.recapTitle || '핵심 정리';
    return { intro: '오늘, 무엇을 할 수 있게 될까요?', demo: '실전에서 확인할 것', live: '이제 실제 화면에서 살펴봅니다' }[page?.kind] || this.lesson.shortTitle;
  },
  presentationPageLabel(page) {
    return page.kind === 'section' ? page.section.title : this.presentationPhase(page.kind);
  },
  presentationNextLabel() {
    if (this.presentationAtBoundary(1)) return '마지막 강의';
    return { demo: '시연 시작', live: '시연 끝내고 정리', recap: '다음 강의' }[this.presentationPage?.kind] || '다음';
  },
  presentationArtStopped() {
    return this.illustrationPaused || this.prefersReducedMotion || !this.artPageVisible || !['case', 'section', 'recap'].includes(this.presentationPage?.kind);
  },
  handlePresentationKeys(event) {
    if (!['learn', 'present'].includes(this.route) || this.readerOpen || this.rehearsalOpen || this.artViewerOpen || this.caseImageOpen || this.topicNavigationOpen || this.drawer || this.previewOutlineOverlay || event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (this.route === 'present' && event.key === 'Escape' && document.fullscreenElement) {
      event.preventDefault(); void this.togglePresentationFullscreen(); return;
    }
    // P/F remain available after clicking a navigation or fullscreen button,
    // but must not intercept text entry, select controls or an open dialog.
    const editable = event.target?.isContentEditable || event.target?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], dialog[open]');
    if (editable) return;
    const key = String(event.key || '').toLowerCase();
    if (event.code === 'KeyF' || key === 'f') {
      event.preventDefault(); void this.togglePresentationFullscreen(); return;
    }
    if (this.route !== 'present') return;
    if (event.code === 'KeyP' || key === 'p') {
      event.preventDefault(); void this.exitPresentation(); return;
    }
    if (event.target?.closest?.('input, textarea, select, button, a, [contenteditable="true"], dialog[open]')) return;
    if (!['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) return;
    event.preventDefault();
    this.movePresentation(event.key === 'ArrowLeft' ? -1 : 1);
  },
  focusPresentation() {
    this.$nextTick(() => {
      document.getElementById('presentation-title')?.focus({ preventScroll: true });
      document.querySelector('.presentation-main')?.scrollTo(0, 0);
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  },
  persistPresentation() {
    if (!this.course || !this.lessonId) return;
    const position = this.route === 'present' ? { lessonId: this.lessonId, pageId: this.presentationPageId }
      : this.presentationResume || { lessonId: this.lessonId, pageId: this.presentationPageId };
    const session = { lessonId: position.lessonId, pageId: position.pageId, timers: JSON.parse(JSON.stringify(this.demoTimers)) };
    this.presentationResume = session;
    writePresentationSession(sessionStore, session);
  },
  pausePresentationTimers(keepLesson = null) {
    let changed = false;
    for (const [id, timer] of Object.entries(this.demoTimers)) {
      if (id !== keepLesson && timer.startedAt !== null) {
        this.demoTimers[id] = pauseDemoTimer(timer, Date.now()); changed = true;
      }
    }
    if (changed) this.persistPresentation();
  },
  togglePresentationTimer() {
    this.presentationNow = Date.now();
    const timer = this.demoTimers[this.lessonId] || createDemoTimer();
    this.demoTimers[this.lessonId] = timer.startedAt === null ? startDemoTimer(timer, this.presentationNow) : pauseDemoTimer(timer, this.presentationNow);
    this.persistPresentation();
  },
  resetPresentationTimer() {
    this.demoTimers[this.lessonId] = resetDemoTimer(); this.presentationNow = Date.now(); this.persistPresentation();
  },
  async exitPresentation() {
    // Presentation-only phases have no direct learning page. Resume at the
    // nearest relevant explanation: intro → case, demo/live → final section.
    const page = this.presentationPage;
    const section = (this.lesson?.sections || []).filter(item => !item.optional).at(-1);
    const learningPage = page?.kind === 'section' || page?.kind === 'case' || page?.kind === 'recap'
      ? page.id : page?.kind === 'demo' || page?.kind === 'live'
        ? (section ? `section-${section.id}` : 'case') : 'case';
    const lessonId = this.lessonId;
    this.pausePresentationTimers(); this.persistPresentation();
    this.showLesson(lessonId, learningPage);
  },
  async togglePresentationFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      // #app outlives the presentation's x-if subtree; switching back to the
      // lesson must not remove the element that owns browser fullscreen.
      else if (document.getElementById('app')?.requestFullscreen) await document.getElementById('app').requestFullscreen();
      else this.notify('이 브라우저에서는 현재 발표 화면을 그대로 사용해 주세요.');
    } catch { this.notify('전체화면을 열지 못했습니다. 현재 발표 화면에서 계속 진행할 수 있습니다.'); }
  },
  openPresentationBody() {
    if (this.presentationPage?.kind === 'section') this.openSection(this.presentationPage.section.id);
    else {
      this.readerOpen = true;
      this.$nextTick(() => setTimeout(() => this.scrollReader('reader-case'), 50));
    }
  },
  openPresentationRehearsal() {
    // Sections have their own authored demonstrations. Start at the first one
    // in the lesson's current order instead of an unrelated previous step.
    const related = getRelatedSteps(this.lesson, this.presentationPage);
    if (related.length) this.stepIndex = related[0].index;
    else if (!Number.isInteger(this.stepIndex) || this.stepIndex < 0 || this.stepIndex >= (this.lesson.steps?.length || 0)) this.stepIndex = 0;
    this.rehearsalOpen = true;
  },
  async copyPresentationCommand() {
    try { await navigator.clipboard.writeText(this.presentationData.demo.command); this.notify('시연 내용을 복사했습니다. 준비한 실습 프로젝트에서 확인해 주세요.'); }
    catch { this.notify('시연 카드의 내용을 직접 선택해 복사해 주세요.'); }
  },
  reconcilePresentation() {
    if (this.route !== 'present') return;
    if (!this.presentationPages.some(page => page.id === this.presentationPageId)) this.goPresentationPage('case');
    this.persistPresentation();
    document.title = `${this.lesson.shortTitle} · 발표 모드 · ${this.course.title} · 강의 노트 2`;
  },
};

export function currentDemoElapsed(timers, lessonId, now) {
  return elapsedDemoMs(timers[lessonId] || createDemoTimer(), now);
}
