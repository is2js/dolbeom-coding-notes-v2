import Alpine from 'alpinejs';
import { renderCourseMarkdown as markdown, renderCourseInline as markdownInline, renderCourseMarkdownImages, renderCourseCaseMarkdown } from './course-markdown.js';
import { presentationCommandGroups, presentationDemoCommands, useCompactPresentationPoints } from './presentation-commands.js';
import { validateCourse, courseMinutes, lessonMinutes, safeRead, safeWrite, COURSE_IDS } from './course.js';
import { createEditor } from './editor.js';
import { createLocalCourseSync } from './local-sync.js';
import { COURSE_STORAGE, readCourseDrafts, readLearningState } from './course-storage.js';
import { lessonIllustration, illustrationDescription, illustrationCaption, sectionIllustrationId, caseIllustrationId } from './illustrations.js';
import { buildPresentationPages, getPresentation, createDemoTimer, formatDemoTime } from './presentation.js';
import { presenterState, presenterMethods, currentDemoElapsed } from './presenter.js';
import { editorAddress, parseEditorRoute, selectEditorLesson } from './editing-route.js';
import { buildLessonFlow, getRelatedSteps, lessonAddress, parseLessonRoute } from './lesson-flow.js';
import { learningState, learningMethods, prepareLearningReturn } from './learning-controller.js';
import editorHtml from './editor.html?raw';
import presentationHtml from './presentation.html?raw';
import demoHtml from './demo.html?raw';
import lessonHtml from './lesson.html?raw';
import homeHtml from './home.html?raw';
import { courseOutcomes } from './course-outcomes.js';
import { introTypewriter } from './intro-typewriter.js';
import { topicThumbnail } from './topic-thumbnails.js';
import { sectionThumbnail } from './section-thumbnails.js';
import { workspaceIcon } from './workspace-icons.js';
import { topicNavigationState, topicNavigationMethods } from './topic-navigation.js';
import { isUpcomingLesson, availableLessons, UPCOMING_MESSAGE } from './upcoming-lesson.js';
import { artViewerState, artViewerMethods } from './art-viewer.js';
import { caseImageViewerState, caseImageViewerMethods } from './case-image-viewer.js';
import { formatSiteUpdatedAt } from './site-update.js';
import { commandUnits } from './command-copy-units.js';
import { writeClipboard } from './clipboard.js';
import { markdownPractice, practiceSeed } from './markdown-practice.js';
import markdownPracticeHtml from './markdown-practice.html?raw';
import topicNavigationHtml from './topic-navigation.html?raw';
import artViewerHtml from './art-viewer.html?raw';
import caseImageViewerHtml from './case-image-viewer.html?raw';
import './styles.css';
import './editor.css';
import './illustrations.css';
import './presentation.css';
import './lesson.css';
import './branding.css';
import './home.css';
import './home-desktop.css';
import './home-art.css';
import './intro-typewriter.css';
import './topic-cards.css';
import './art-viewer.css';
import './case-image-viewer.css';
import './workspace-rail.css';
import './topic-navigation.css';
import './lesson-preview-navigation.css';
import './lesson-preview-progress.css';
import './lesson-preview-motion.css';
import './site-update.css';
import './command-copy.css';
import './prose.css';
import './markdown-practice.css';
import './backend-art.css';
import './backend-theme.css';
import './backend-progress.css';

const canEditCourse = import.meta.env.DEV && ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
if (canEditCourse) {
  document.getElementById('editor-host').innerHTML = `<template x-if="editor && editor.working && route === 'editor'">${editorHtml}</template>`;
}
document.getElementById('learning-template').innerHTML = lessonHtml.replace('<!-- SHARED_DEMO -->', demoHtml).replace('<!-- TOPIC_NAVIGATION -->', topicNavigationHtml).replace('<!-- MARKDOWN_PRACTICE -->', markdownPracticeHtml.replace('PRACTICE_BODY', 'learningPage.section.body'));
document.getElementById('intro-template').innerHTML = homeHtml;
document.getElementById('presentation-host').innerHTML = `<template x-if="course && !loading && route === 'present'">${presentationHtml.replace('<!-- SHARED_DEMO -->', demoHtml).replace('<!-- TOPIC_NAVIGATION -->', topicNavigationHtml).replace('<!-- MARKDOWN_PRACTICE -->', markdownPracticeHtml.replace('PRACTICE_BODY', 'presentationPage.section.body'))}</template>`;
document.getElementById('art-viewer-host').innerHTML = artViewerHtml;
document.getElementById('art-viewer-host').insertAdjacentHTML('beforeend', caseImageViewerHtml);
document.querySelector('.brand h1').setAttribute('x-text', 'brandTitle');
document.querySelector('.brand-kicker').setAttribute('x-text', "course ? course.author + '이 풀어주는' : '돌범이 풀어주는'");
const DRAFT_KEY = COURSE_STORAGE.draft;
const PROGRESS_KEY = COURSE_STORAGE.progress;
const LAST_KEY = COURSE_STORAGE.last;
const RECOVERY_KEY = COURSE_STORAGE.recovery;
const clone = value => JSON.parse(JSON.stringify(value));
const sameCourse = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const usesCurrentDesign = () => !canEditCourse || new URLSearchParams(location.search).get('design') !== 'legacy';
const widePreviewOutline = () => window.matchMedia('(min-width: 1120px)').matches;
function readCompletedTopics() {
  const saved = safeRead(localStorage, PROGRESS_KEY, []);
  return Array.isArray(saved) ? [...new Set(saved.filter(id => COURSE_IDS.includes(id)))] : [];
}
function readPreviewVisits() {
  const visits = safeRead(localStorage, COURSE_STORAGE.previewVisits, {});
  return visits && typeof visits === 'object' && !Array.isArray(visits) ? visits : {};
}
const visitedPageIds = (visits, id) => Array.isArray(visits[id]) ? visits[id] : [];
let localSync = null;
const paths = {
  chevron: '<path d="m9 5 7 7-7 7"/>', chevronLeft: '<path d="m15 5-7 7 7 7"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  home: '<path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z"/>',
  book: '<path d="M12 5v16m0-16C8 2 4 3 2 4v15c4-2 7-1 10 2 3-3 6-4 10-2V4c-2-1-6-2-10 1Z"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="1"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/>',
  play: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m10 8 6 4-6 4z"/>',
  settings: '<path d="m10 2-.8 3-2 .9-2.8-1-2 3.4 2.2 2v2.4l-2.2 2 2 3.4 2.8-1 2 .9.8 3h4l.8-3 2-.9 2.8 1 2-3.4-2.2-2v-2.4l2.2-2-2-3.4-2.8 1-2-.9L14 2z"/><circle cx="12" cy="12" r="3"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3m6 0h4M3 7h18"/>',
  code: '<path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18"/>',
  layers: '<path d="m12 2 10 6-10 6L2 8zm-10 11 10 6 10-6M2 18l10 6 10-6"/>',
  files: '<path d="M3 7h7l2 3h9v11H3zM3 7V3h8l2 3h8v4"/>',
  ide: '<rect x="2" y="3" width="20" height="15" rx="2"/><path d="M8 22h8m-4-4v4m-5-12 3-3m-3 3 3 3m7-6-3 6"/>',
  frontend: '<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M2 8h20M5 5h.1m3 0h.1m3 0h.1M6 12h5v5H6zm9 0h4m-4 4h4"/>',
  backend: '<rect x="4" y="2" width="16" height="8" rx="2"/><rect x="4" y="14" width="16" height="8" rx="2"/><path d="M7 6h.1m3 0h.1M7 18h.1m3 0h.1m4-12h3m-3 12h3M12 10v4"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  git: '<circle cx="7" cy="5" r="3"/><circle cx="7" cy="19" r="3"/><circle cx="18" cy="6" r="3"/><path d="M7 8v8m11-7c0 5-11 2-11 7"/>',
  github: '<path d="M8 21c-5 1-5-3-7-3m14 5v-4c0-1-.1-2-1-3 4 0 7-2 7-6 0-2-.5-3-2-4 .5-1 .5-3 0-4-2 0-3 1-4 2-2-.5-4-.5-6 0-1-1-2-2-4-2-.5 1-.5 3 0 4-1.5 1-2 2-2 4 0 4 3 6 7 6-1 1-1 2-1 3v4"/>',
  bot: '<rect x="3" y="6" width="18" height="15" rx="4"/><path d="M12 2v4M7 11v3m10-3v3m-9 3h8M0 11v5m24-5v5"/>',
  codex: '<path d="m12 2 3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1z"/>',
  sparkles: '<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4zM20 1v4m-2-2h4"/>',
  bulb: '<path d="M9 18h6m-5 4h4M8 15c-5-4-3-11 4-11s9 7 4 11l-1 3H9zM12 0v1M1 9h2m18 0h2M3 2l2 2m14 0 2-2"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
  reset: '<path d="M3 10a9 9 0 1 1 1 8M3 4v6h6"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  check: '<path d="m4 12 5 5L20 6"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.code}</svg>`;
Alpine.data('introTypewriter', introTypewriter);
Alpine.data('markdownPractice', markdownPractice);
Alpine.data('courseApp', () => ({
  ...presenterState(), ...presenterMethods, ...learningState(), ...learningMethods,
  ...topicNavigationState(), ...topicNavigationMethods, ...artViewerState(), ...artViewerMethods, ...caseImageViewerState(), ...caseImageViewerMethods,
  loading: true, error: '', course: null, baseCourse: null, editor: null, legacyDraft: null, courseOutcomes,
  siteUpdatedAt: __SITE_UPDATED_AT__, siteUpdatedLabel: formatSiteUpdatedAt(__SITE_UPDATED_AT__),
  canEditCourse,
  route: 'learn', lessonId: COURSE_IDS[0], view: 'map', infoTab: 'case', stepIndex: 0,
  designPreview: usesCurrentDesign(),
  previewOutlineWide: widePreviewOutline(),
  previewOutlineOpen: widePreviewOutline(),
  get previewOutlineActive() { return this.designPreview && this.route !== 'present' && !!this.course && !this.loading; },
  get previewOutlineOverlay() { return this.previewOutlineActive && this.previewOutlineOpen && !this.previewOutlineWide; },
  previewPagesFor: buildLessonFlow,
  previewPageAddress: lessonAddress,
  fitPreviewOutline() {
    const wide = widePreviewOutline();
    if (wide === this.previewOutlineWide) return;
    this.previewOutlineWide = wide;
    if (wide) this.previewOutlineOpen = true;
    else this.closePreviewOutline(!!document.activeElement?.closest('#preview-outline-panel'));
  },
  togglePreviewOutline() {
    if (this.previewOutlineActive && this.previewOutlineOpen) {
      this.closePreviewOutline(true);
      return;
    }
    this.drawer = false;
    this.previewOutlineOpen = true;
    this.$nextTick(() => document.querySelector('.lesson-preview-outline-close')?.focus({preventScroll:true}));
  },
  closePreviewOutline(restoreFocus = false) {
    this.previewOutlineOpen = false;
    if (restoreFocus) this.$nextTick(() => this.$refs.previewOutlineToggle?.focus({preventScroll:true}));
  },
  async runPreviewMenuAction(action) {
    const overlay = this.previewOutlineOverlay;
    if (overlay) this.closePreviewOutline();
    await action();
    if (overlay) this.$nextTick(() => this.focusMain({preventScroll:true}));
  },
  async selectPreviewSection(event, topicId, pageId) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    await this.runPreviewMenuAction(async () => {
      if (this.route === 'editor' && !await prepareLearningReturn(this.editor)) {
        this.notify('저장 상태를 확인한 뒤 다시 강의로 돌아가 주세요. 입력한 내용은 편집기에 남아 있습니다.');
        return;
      }
      this.showLesson(topicId, pageId);
    });
  },
  revealPreviewSection(outline) {
    this.$nextTick(() => {
      const current = outline.querySelector('[aria-current="step"]');
      if (!current?.getClientRects().length) return;
      const scroller = outline.querySelector('.lesson-preview-outline-topics');
      if (scroller.scrollHeight <= scroller.clientHeight) return;
      const viewport = scroller.getBoundingClientRect();
      const item = current.getBoundingClientRect();
      if (item.bottom + 8 > viewport.bottom) scroller.scrollTop += item.bottom + 8 - viewport.bottom;
      else if (item.top - 8 < viewport.top) scroller.scrollTop += item.top - 8 - viewport.top;
    });
  },
  completed: [], previewVisits: {}, drawer: false, readerOpen: false, toast: '', toastTimer: null, hasDraft: false,
  isUpcomingLesson,
  get availableLessonCount() { return availableLessons(this.course).length; },
  get previewProgressCompleted() {
    return availableLessons(this.course).filter(lesson => this.completed.includes(lesson.id)).length;
  },
  get previewProgressPercent() {
    const total = this.availableLessonCount;
    return total ? Math.round(this.previewProgressCompleted / total * 100) : 0;
  },
  get hasLearningProgress() {
    return this.completed.length > 0 || Object.values(this.previewVisits).some(pages => Array.isArray(pages) && pages.length > 0);
  },
  resetLearningProgress() {
    if (!this.hasLearningProgress) return;
    try {
      localStorage.setItem(PROGRESS_KEY,'[]');
      localStorage.setItem(COURSE_STORAGE.previewVisits,'{}');
    } catch {
      this.notify('진행 기록을 초기화하지 못했습니다.');
      return;
    }
    this.completed = [];
    this.previewVisits = {};
    this.notify('학습 진행 기록을 초기화했습니다.');
    this.$nextTick(() => document.querySelector('.lesson-preview-progress > summary')?.focus({preventScroll:true}));
  },
  get previewTopicProgress() {
    return availableLessons(this.course).map(topic => {
      const pages = buildLessonFlow(topic);
      const opened = new Set(visitedPageIds(this.previewVisits, topic.id));
      const complete = this.completed.includes(topic.id);
      const count = pages.filter(page => opened.has(page.id)).length;
      return {
        id: topic.id,
        title: topic.shortTitle,
        complete,
        count,
        total: pages.length,
        percent: complete ? 100 : Math.round(count / pages.length * 100),
      };
    });
  },
  rememberPreviewPage() {
    if (!this.designPreview || this.route !== 'learn') return;
    const { lessonId, learningPageId } = this;
    const stored = readPreviewVisits();
    const previous = visitedPageIds(stored, lessonId);
    if (previous.includes(learningPageId)) {
      this.previewVisits = stored;
      return;
    }
    this.previewVisits = {...stored, [lessonId]: [...previous, learningPageId]};
    safeWrite(localStorage, COURSE_STORAGE.previewVisits, this.previewVisits);
  },
  illustrationPaused: false, prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches, artPageVisible: !document.hidden,
  syncState: { mode: import.meta.env.DEV ? 'local' : 'browser', status: 'connecting', conflict: false, message: '' },
  infoTabs: [{id:'case',label:'사례'},{id:'concept',label:'핵심 개념'},{id:'mistakes',label:'실수'},{id:'summary',label:'정리'}],
  icon, workspaceIcon, lessonIllustration, illustrationDescription, illustrationCaption, sectionIllustrationId, topicThumbnail, sectionThumbnail, markdown, markdownInline, renderCourseMarkdownImages, renderCourseCaseMarkdown, practiceSeed, presentationCommandGroups, presentationDemoCommands, useCompactPresentationPoints, coreMinutes: lessonMinutes,
  get lesson() { return this.course?.lessons.find(l => l.id === this.lessonId) || this.course?.lessons[0]; },
  get brandTitle() { return (this.course?.title || '돌범이 풀어주는 백엔드 첫 실습').replace(/^돌범이 풀어주는\s*/, '') + ' · 강의 노트 2'; },
  get step() { return this.lesson?.steps[Math.min(this.stepIndex, this.lesson.steps.length - 1)]; },
  get lessonDuration() { return this.lesson ? lessonMinutes(this.lesson) : 0; },
  get totalMinutes() { return this.course ? courseMinutes({ ...this.course, lessons: availableLessons(this.course) }) : 0; },
  get isComplete() { return this.completed.includes(this.lessonId); },
  get learningPages() { return buildLessonFlow(this.lesson); },
  get learningPageIndex() { return Math.max(0,this.learningPages.findIndex(page=>page.id === this.learningPageId)); },
  get learningPage() { return this.learningPages[this.learningPageIndex]; },
  get learningExamples() { return getRelatedSteps(this.lesson,this.learningPage); },
  get learningExampleIndex() { return Math.max(0,this.learningExamples.findIndex(example=>example.index === this.stepIndex)); },
  get learningIllustrationId() {
    return this.learningPage?.kind === 'case' ? caseIllustrationId(this.lesson.id) : sectionIllustrationId(this.learningPage?.section, this.lesson.id);
  },
  get learningPhase() { return ({case:'시작 사례',section:'본문 설명',recap:'핵심 정리'})[this.learningPage?.kind] || ''; },
  get learningTitle() { return this.learningPage?.kind === 'case' ? this.lesson.case.title : this.learningPage?.title; },
  get caseRepositoryUrl() { return ''; },
  get learningCue() { return ''; },
  get learningNextTitle() { return this.learningPages[this.learningPageIndex + 1]?.title || this.course.lessons[this.course.lessons.findIndex(item => item.id === this.lessonId) + 1]?.shortTitle || '전체 강의를 마쳤습니다.'; },
  get presentationPages() { return this.lesson ? buildPresentationPages(this.lesson) : []; },
  get presentationPageIndex() { return Math.max(0, this.presentationPages.findIndex(page => page.id === this.presentationPageId)); },
  get presentationPage() { return this.presentationPages[this.presentationPageIndex]; },
  get presentationIllustrationId() {
    return this.presentationPage?.kind === 'case' ? caseIllustrationId(this.lesson.id) : sectionIllustrationId(this.presentationPage?.section, this.lesson.id);
  },
  get presentationData() { return this.lesson ? getPresentation(this.lesson) : null; },
  get presentationTimer() { return this.demoTimers[this.lessonId] || createDemoTimer(); },
  get presentationElapsed() { return formatDemoTime(currentDemoElapsed(this.demoTimers, this.lessonId, this.presentationNow)); },
  get illustrationMotionStopped() { return this.illustrationPaused || this.prefersReducedMotion || !this.artPageVisible || this.view !== 'map'; },
  get codeLines() { return (this.step?.code || '# 이 단계의 설명을 읽어 보세요.').split(/\r\n|\r|\n/); },
  get codeCopyByLine() { return Object.fromEntries(commandUnits(this.step?.code || '',this.step?.language || 'text').map(unit=>[unit.start,unit])); },
  get sceneTitle() { return ({terminal:'Windows Terminal · PowerShell',vscode:'Visual Studio Code',pycharm:'PyCharm / Python',browser:'Browser preview',code:'Code walkthrough',git:'Git / change review',architecture:'Request & response'})[this.step?.scene] || 'Development workspace'; },
  async init() {
    const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
    motionPreference.addEventListener('change',event=>{this.prefersReducedMotion=event.matches;});
    document.addEventListener('visibilitychange',()=>{this.artPageVisible=!document.hidden;});
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}data/course.json`, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`강의 데이터 응답: ${response.status}`);
      this.baseCourse = validateCourse(await response.json());
      this.course = clone(this.baseCourse);
      const saved = readLearningState(localStorage,this.course);
      this.completed = saved.completed;
      this.previewVisits = saved.visits;
      this.selectLearningLocation(saved.last.lessonId,saved.last.pageId);
      this.illustrationPaused = safeRead(localStorage,COURSE_STORAGE.paused,false) === true;
      this.$watch('illustrationPaused', value => safeWrite(localStorage,COURSE_STORAGE.paused,value));
      if (canEditCourse) await this.initCourseEditing();
      this.initPresentation();
      this.initTopicNavigation();
      this.readRoute(true);
      for (const key of ['route', 'lessonId', 'learningPageId', 'presentationPageId']) {
        this.$watch(key, () => {
          this.closeArtViewer({restoreFocus:false});
          this.closeCaseImageViewer({restoreFocus:false});
          this.syncTopicNavigation();
        });
      }
      this.$watch('course.lessons', () => this.syncTopicNavigation());
      window.addEventListener('hashchange', ()=>this.readRoute());
      window.addEventListener('storage', event => {
        if (event.storageArea !== localStorage) return;
        if (event.key === PROGRESS_KEY || event.key === null) this.completed = readCompletedTopics();
        if (event.key === COURSE_STORAGE.previewVisits || event.key === null) this.previewVisits = readPreviewVisits();
      });
      this.$watch('readerOpen', open=>{
        if(open && !this.$refs.reader.open) this.$refs.reader.showModal();
        else if(!open && this.$refs.reader.open) this.$refs.reader.close();
      });
      this.$watch('infoTab', ()=>this.$nextTick(()=>document.querySelector('.panel-body')?.scrollTo(0,0)));
      this.$watch('stepIndex', ()=>this.$nextTick(()=>{
        document.querySelector('.demo-content')?.scrollTo(0,0);
        document.querySelector('.step-code')?.scrollTo(0,0);
      }));
      this.loading = false;
    } catch (e) { this.error = e.message || '실행 서버와 강의 JSON을 확인해 주세요.'; this.loading=false; }
  },
  async initCourseEditing() {
    if (!canEditCourse) return;
    const {stored,recovery,legacyDraft} = readCourseDrafts(localStorage,{local:true,baseCourse:this.baseCourse});
    this.legacyDraft = legacyDraft;
    if (stored) {
      try { this.course = validateCourse(stored); this.hasDraft = true; }
      catch { this.notify('저장된 편집본 형식이 달라 기본 콘텐츠로 열었습니다.'); }
    }
    this.editor = createEditor({
      getCourse:()=>clone(this.course), onApply:(data,meta)=>this.applyCourse(data,meta),
      onReset:()=>this.resetCourse(), toast:message=>this.notify(message), renderMarkdown:markdown,
      onDraft:data=>this.recordDraft(data,!!(this.editor?.isDirty || this.editor?.hasUnsaved)),
      onChange:()=>{if(this.editor?.isDirty || this.editor?.hasUnsaved)localSync?.markEdited();},
    });
    this.editor.open();
    // Reconcile migrated browser drafts with the project file before saving.
    const draft = recovery?.dirty ? recovery.course : !recovery && stored && !sameCourse(stored,this.baseCourse) ? stored : null;
    localSync = createLocalCourseSync({
      onState:state=>{ this.syncState=state; },
      isDirty:()=>!!(this.editor.isDirty || this.editor.hasUnsaved),
      onRemote:(data,meta)=>this.acceptFileCourse(data,meta),
    });
    const connected = await localSync.connect({draft,baseRevision:recovery?.baseRevision});
    if (connected.restoreDraft && draft) this.restoreWorkingDraft(draft);
    const poll = ()=>{ if(document.visibilityState!=='hidden')void localSync.poll(); };
    const pollTimer=setInterval(poll,2000);
    window.addEventListener('focus',poll);
    document.addEventListener('visibilitychange',poll);
    window.addEventListener('pagehide',()=>{clearInterval(pollTimer); if(this.editor.isDirty || this.editor.hasUnsaved)this.recordDraft(this.editor.working,true);},{once:true});
    this.$watch('editor.lessonId', () => this.syncEditorAddress());
    this.$watch('editor.focusId', () => this.syncEditorAddress());
  },
  readRoute(initial=false) {
    this.designPreview = usesCurrentDesign();
    this.closeArtViewer({restoreFocus:false});
    if (this.readPresentationRoute(initial)) return;
    this.pausePresentationTimers(); this.rehearsalOpen=false; this.readerOpen=false;
    if (['','#/','#/home','#/curriculum','#/instructor'].includes(location.hash)) {
      const anchor = {'#/curriculum':'intro-path-title','#/instructor':'instructor'}[location.hash];
      if (location.hash && !anchor) history.replaceState(history.state, '', new URL('.', location.href).pathname + location.search);
      this.route='home'; this.drawer=false;
      document.title=this.course.title + ' · 강의 노트 2';
      if(anchor)this.$nextTick(()=>requestAnimationFrame(()=>document.getElementById(anchor)?.scrollIntoView()));
      return;
    }
    const editing = parseEditorRoute(location.hash, this.editor?.working || this.course, this.editor?.lessonId || this.lessonId);
    if (canEditCourse && editing) {
      this.editor.open();
      if (this.editor.lessonId !== editing.lessonId) this.editor.selectLesson(editing.lessonId);
      this.editor.focusItem(editing.itemId);
      selectEditorLesson(this,editing.lessonId); this.route='editor'; this.drawer=false;
      this.syncEditorAddress();
      document.title='본문 편집 · ' + this.course.title + ' · 강의 노트 2'; return;
    }
    const first = this.course.lessons[0].id;
    const last = initial ? this.lessonId : first;
    let learning = editing
      ? {lessonId:editing.lessonId,pageId:['case','recap'].includes(editing.itemId) ? editing.itemId : 'section-' + editing.itemId}
      : parseLessonRoute(location.hash,this.course,last) || {lessonId:COURSE_IDS.includes(last)?last:first,pageId:'case'};
    if (isUpcomingLesson(learning.lessonId)) {
      learning = {lessonId:first,pageId:'case'};
      this.notify(UPCOMING_MESSAGE);
    }
    this.selectLearningLocation(learning.lessonId,learning.pageId);
    this.route='learn'; this.infoTab='case'; this.readerOpen=false;
    this.rememberPreviewPage();
    document.title=`${this.lesson.shortTitle} · ${this.course.title} · 강의 노트 2`;
    safeWrite(localStorage,LAST_KEY,{lessonId:this.lessonId,pageId:this.learningPageId});
    const address=lessonAddress(this.lessonId,this.learningPageId);
    if(location.hash !== address)history.replaceState(null,'',address);
  },
  toggleDesignPreview() {
    if (!canEditCourse) return;
    const url = new URL(location.href);
    if (this.designPreview) url.searchParams.set('design', 'legacy');
    else url.searchParams.delete('design');
    history.replaceState(history.state, '', url);
    this.designPreview = usesCurrentDesign();
    this.previewOutlineOpen = this.designPreview && this.previewOutlineWide;
    this.rememberPreviewPage();
  },
  showLesson(id,pageId='case') {
    if(!COURSE_IDS.includes(id)) return;
    if(isUpcomingLesson(id)) { this.notify(UPCOMING_MESSAGE); return; }
    const changedTopic=this.lessonId !== id;
    this.selectLearningLocation(id,pageId); this.route='learn'; this.infoTab='case'; this.readerOpen=false;
    const address=lessonAddress(this.lessonId,this.learningPageId);
    if(location.hash !== address) location.hash=address.slice(1);
    else this.readRoute();
    safeWrite(localStorage,LAST_KEY,{lessonId:id,pageId:this.learningPageId});
    this.$nextTick(()=>{if(changedTopic)window.scrollTo({top:0,behavior:'instant'});else document.querySelector('.lesson-flow-workspace .section-navigation')?.scrollIntoView({block:'start',behavior:'instant'});});
  },
  async goHome(view='map') {
    const editing=this.route === 'editor';
    if(editing && !await prepareLearningReturn(this.editor)) {
      this.notify('저장 상태를 확인한 뒤 다시 연습으로 돌아가 주세요. 입력한 내용은 편집기에 남아 있습니다.');
      return;
    }
    const page=editing ? ['case','recap'].includes(this.editor.focusId) ? this.editor.focusId : 'section-'+this.editor.focusId : this.learningPageId;
    this.showLesson(editing ? this.editor.lessonId : this.lessonId,page); this.view=view; this.drawer=false;
    if(view === 'demo')this.showLearningDemo();
  },
  async goIntro() {
    if(this.route === 'editor' && !await prepareLearningReturn(this.editor)) {
      this.notify('저장 상태를 확인한 뒤 다시 돌아가 주세요. 입력한 내용은 편집기에 남아 있습니다.');
      return;
    }
    this.drawer=false; this.readerOpen=false;
    if (location.hash) history.pushState(history.state, '', new URL('.', location.href).pathname + location.search);
    this.readRoute();
    window.scrollTo({top:0,behavior:'instant'});
  },
  openEditor(itemId=this.route === 'learn' ? (this.learningPage.section?.id || this.learningPage.id) : this.route === 'editor' ? this.editor.focusId : 'case', id=this.lessonId) {
    if(!canEditCourse || !this.editor)return;
    this.readerOpen=false;this.editor.open();
    if(this.editor.lessonId !== id)this.editor.selectLesson(id);
    const target=this.editor.focusItem(itemId);
    selectEditorLesson(this,this.editor.lessonId);this.route='editor';this.drawer=false;
    const address=editorAddress(this.editor.lessonId,target);
    if(location.hash !== address)location.hash=address.slice(1);
    else this.syncEditorAddress();
    window.scrollTo({top:0,behavior:'instant'});
  },
  syncEditorAddress() {
    if(this.route !== 'editor' || !this.editor?.working)return;
    selectEditorLesson(this,this.editor.lessonId);
    const address=editorAddress(this.editor.lessonId,this.editor.focusId || 'case');
    if(location.hash !== address)history.replaceState(null,'',address);
  },
  focusMain(options) { const main=document.querySelector(this.route==='editor'?(this.editor.uiMode === 'focus' ? '.editor-focus' : '.editor-workspace'):this.route==='present'?'#presentation-main':this.route==='home'?'#intro-main':'#lesson-main');if(main){main.tabIndex=-1;main.focus(options);} },
  exportLegacyDraft() {
    if(!this.legacyDraft)return;
    const blob=new Blob([JSON.stringify(this.legacyDraft,null,2)+'\n'],{type:'application/json;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');link.href=url;link.download=`dolbeom-backend-previous-draft-${new Date().toISOString().slice(0,10)}.json`;
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    this.notify('이전 2편 초안을 JSON으로 백업했습니다.');
  },
  recordDraft(data,dirty=true,baseRevision=localSync?.revision || null) {
    if(!safeWrite(localStorage,RECOVERY_KEY,{course:clone(data),dirty,baseRevision,updatedAt:Date.now()})) {
      throw new Error('브라우저 초안 저장 공간이 부족합니다. JSON으로 백업해 주세요.');
    }
  },
  restoreWorkingDraft(draft) {
    try {
      if(!draft?.lessons || !Array.isArray(draft.lessons) || draft.lessons.length!==COURSE_IDS.length || !draft.lessons.every(l=>COURSE_IDS.includes(l.id)&&Array.isArray(l.sections)&&l.sections.length&&Array.isArray(l.steps)&&l.steps.length))throw Error('초안 구조');
      this.editor.restoreDraft(clone(draft));
      this.notify('보관한 브라우저 초안을 복구했습니다.');
    } catch { this.notify('복구할 초안 구조를 읽을 수 없습니다. 저장된 원본으로 열었습니다.'); }
  },
  acceptFileCourse(data,{force=false,revision=null}={}) {
    const next=validateCourse(clone(data));
    const selectedStepId=this.step?.id;
    if(force)this.editor.replaceWorking(next);
    else if(!this.editor.acceptExternal(next))return false;
    this.course=next;this.baseCourse=clone(next);this.hasDraft=false;
    this.stepIndex=Math.min(this.stepIndex,this.lesson.steps.length-1);
    if(this.route === 'learn')this.reconcileLearningFlow(selectedStepId);
    safeWrite(localStorage,DRAFT_KEY,next);
    // The transport advances its revision after this callback returns, so use
    // the accepted snapshot's revision rather than its previous baseline.
    this.recordDraft(next,false,revision);
    if(this.route==='learn')document.title=`${this.lesson.shortTitle} · ${this.course.title} · 강의 노트 2`;
    this.reconcilePresentation();
    return true;
  },
  async applyCourse(data,{source='edit'}={}) {
    const next = validateCourse(clone(data));
    const initialWorking=JSON.stringify(this.editor.working);
    if(source==='edit' || !localSync) {
      if(!safeWrite(localStorage,DRAFT_KEY,next)) throw new Error('브라우저 저장 공간이 부족합니다. 내용을 줄이거나 JSON으로 백업해 주세요.');
      const selectedStepId=this.step?.id;
      this.course=next;this.hasDraft=true;
      if(this.route === 'learn')this.reconcileLearningFlow(selectedStepId);
    }
    if(localSync) {
      const saved=await localSync.save(next);
      this.baseCourse=clone(saved.course);
      if(source==='import'){
        const selectedStepId=this.step?.id;
        this.course=next;safeWrite(localStorage,DRAFT_KEY,next);
        if(this.route === 'learn')this.reconcileLearningFlow(selectedStepId);
      }
      const latestWorking=this.editor.working;
      const newer=JSON.stringify(latestWorking)!==initialWorking && !sameCourse(latestWorking,next);
      this.recordDraft(newer?latestWorking:next,newer);
      this.hasDraft=newer;
    } else this.recordDraft(next,false);
    this.stepIndex=Math.min(this.stepIndex,this.lesson.steps.length-1);
    if(this.route === 'learn')this.reconcileLearningFlow();
    if(this.route==='learn')document.title=`${this.lesson.shortTitle} · ${this.course.title} · 강의 노트 2`;
    this.reconcilePresentation();
  },
  async resetCourse() {
    const previouslyDismissed = safeRead(localStorage, COURSE_STORAGE.previousDismissed, false);
    if (!safeWrite(localStorage, COURSE_STORAGE.previousDismissed, true)) throw new Error('이전 초안 상태를 저장할 수 없어 초기화를 중단했습니다.');
    if(localSync){
      try { await localSync.useFileVersion(); }
      catch (error) { safeWrite(localStorage, COURSE_STORAGE.previousDismissed, previouslyDismissed); throw error; }
      return;
    }
    const selectedStepId=this.step?.id;
    localStorage.removeItem(DRAFT_KEY);localStorage.removeItem(RECOVERY_KEY);this.course=clone(this.baseCourse);this.hasDraft=false;this.stepIndex=0;
    if(this.route === 'learn')this.reconcileLearningFlow(selectedStepId);
  },
  async useFileVersion() {
    if(!localSync || this.editor.busy)return;
    this.editor.beginFileOperation();
    try{await localSync.useFileVersion();this.notify('최신 프로젝트 파일을 불러왔습니다.');}
    catch(error){this.notify(error.message);}
    finally{this.editor.busy=false;}
  },
  async keepBrowserVersion() {
    if(!localSync || this.editor.busy)return;
    this.editor.beginFileOperation();
    try{
      const data=validateCourse(clone(this.editor.working));
      const saved=await localSync.keepBrowserVersion(data);
      this.baseCourse=clone(saved.course);
      if(sameCourse(this.editor.working,data)){
        const selectedStepId=this.step?.id;
        this.course=clone(data);
        if(this.route === 'learn')this.reconcileLearningFlow(selectedStepId);
      }
      safeWrite(localStorage,DRAFT_KEY,data);
      this.editor.acknowledge(data);
      this.recordDraft(this.editor.working,this.editor.isDirty);
      this.hasDraft=this.editor.isDirty;
      this.notify('편집본을 프로젝트 파일에 저장했습니다. 이전 파일은 백업했습니다.');
    }catch(error){this.notify(error.message);}
    finally{this.editor.busy=false;}
  },
  async retrySync() {
    if(!localSync)return;
    await localSync.poll();
    if(!localSync.hasConflict)await this.editor.save(true);
  },
  notify(message) { clearTimeout(this.toastTimer); this.toast=message; this.toastTimer=setTimeout(()=>{this.toast='';},4200); },
  nextStep() { if(this.route === 'learn')this.moveLearningExample(1);else if(this.stepIndex<this.lesson.steps.length-1)this.stepIndex++; },
  prevStep() { if(this.route === 'learn')this.moveLearningExample(-1);else if(this.stepIndex>0)this.stepIndex--; },
  browserPreview() {
    const panel = document.createElement('div');
    panel.className = 'sample-page';
    const title = document.createElement('h3');
    title.textContent = this.step.title;
    const result = document.createElement('p');
    result.className = 'sample-state';
    result.textContent = this.step.output || this.step.description;
    panel.append(title,result);
    return panel.outerHTML;
  },
  nextInfoTab(delta,event) {const index=this.infoTabs.findIndex(t=>t.id===this.infoTab);this.infoTab=this.infoTabs[(index+delta+this.infoTabs.length)%this.infoTabs.length].id;this.$nextTick(()=>document.getElementById('info-tab-'+this.infoTab)?.focus());},
  toggleComplete() { this.completed=this.isComplete?this.completed.filter(id=>id!==this.lessonId):[...this.completed,this.lessonId];if(!safeWrite(localStorage,PROGRESS_KEY,this.completed))this.notify('학습 표시를 저장하지 못했습니다.');else this.notify(this.isComplete?'한 걸음 더 배웠습니다. 학습 완료!':'학습 완료 표시를 취소했습니다.'); },
  async copyStep() {
    const text=this.step.code || this.step.description;
    await this.copyCodeText(text,'현재 단계의 전체 코드를 복사했습니다.');
  },
  async copyCodeText(text,message='명령어를 복사했습니다.') {
    const copied=await writeClipboard(text);
    this.notify(copied ? message : '복사하지 못했습니다. 브라우저의 복사 권한을 확인하거나 코드 텍스트를 직접 선택해 주세요.');
    return copied;
  },
  async copyCodeFromEvent(event) {
    const button=event.target.closest?.('button[data-copy-value]');
    if(!button || !event.currentTarget.contains(button))return;
    const text=button.getAttribute('data-copy-value');
    const copied=await this.copyCodeText(text,button.dataset.copyKind==='block' ? '전체 코드를 복사했습니다.' : '명령어를 복사했습니다.');
    if(!copied)return;
    button.dataset.copyState='copied';
    const label=button.querySelector('.command-copy-label');
    if(label)label.textContent='완료';
    clearTimeout(button.copyFeedbackTimer);
    button.copyFeedbackTimer=setTimeout(()=>{delete button.dataset.copyState;if(label)label.textContent=button.dataset.copyKind==='block'?'전체 복사':'복사';},1600);
  },
  openSection(id) {this.readerOpen=true;this.$nextTick(()=>setTimeout(()=>this.scrollReader('section-'+id),50));},
  scrollReader(id) {document.getElementById(id)?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});},
}));

Alpine.start();
