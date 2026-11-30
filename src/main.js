import Alpine from 'alpinejs';
import instructor from './instructor.html?raw';
import { outcomes, stages, validateCourse, readRoute, route, storageGet, storageSet } from './course.js';
import { renderMarkdown } from './markdown.js';
import { writeClipboard } from './clipboard.js';
import './styles.css';
import './command-copy.css';

const localAuthor = import.meta.env.DEV && ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const asset = path => import.meta.env.BASE_URL + path;
const makeCopy = obj => JSON.parse(JSON.stringify(obj));
let sync, timer, dirty = false;
const displayTime = new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});

Alpine.data('notebook', () => ({
  course:null, ready:false, error:'', page:'home', lesson:null, section:null, intro:false, homePart:'',
  canEdit:localAuthor, outcomes, done:storageGet('progress',{}), last:storageGet('last',null),
  paused:storageGet('pause',matchMedia('(prefers-reduced-motion: reduce)').matches),
  navOpen:matchMedia('(min-width: 1050px)').matches, openTopic:'', zoomNative:false, zoomSrc:asset('art/hero.svg#still'),
  updated:displayTime.format(new Date(__UPDATED_AT__))+' KST', syncState:{message:'',conflict:false},
  asset, url:route, md:renderMarkdown, codes:source=>renderMarkdown(source,true), pad:x=>String(x).padStart(2,'0'),
  stage(item){return stages[item.id];},
  zip(start=false){
    const previous=this.course.lessons[Math.max(0,this.course.lessons.findIndex(l=>l.id===this.lesson.id)-1)];
    return asset('practice/downloads/'+this.stage(start?previous:this.lesson)[0]+'.zip');
  },
  focusMain(){document.querySelector(this.page==='home'?'main.home':'main.reader')?.focus();},
  art(id,section,thumb=false){return asset('art/'+id+'/'+section+(thumb?'-thumb':'')+'.svg');},
  get still(){return this.paused?'#still':'';},
  get present(){return this.page==='present';},
  get sectionIndex(){return this.lesson.sections.findIndex(s=>s.id===this.section.id);},
  get sectionCount(){return this.course.lessons.reduce((n,item)=>n+item.sections.length,0);},
  get totalMinutes(){return this.course.lessons.reduce((n,item)=>n+Number(item.minutes),0);},
  get completedCount(){return this.course.lessons.reduce((n,l)=>n+l.sections.filter(s=>this.done[l.id+'/'+s.id]).length,0);},
  get resumeHref(){const first=this.course.lessons[0];return this.last?route('lesson',this.last[0],this.last[1]):route('lesson',first.id);},
  get atStart(){return this.intro || (!this.present && this.lesson.id===this.course.lessons[0].id && this.sectionIndex===0);},
  get atEnd(){return !this.intro && this.lesson.id===this.course.lessons.at(-1).id && this.sectionIndex===this.lesson.sections.length-1;},
  get isDone(){return !!this.done[this.lesson.id+'/'+this.section.id];},
  async init(){
    try {
      const res=await fetch(asset('data/course.json'),{cache:'no-cache'});
      if(!res.ok)throw Error('강의 데이터를 읽을 수 없습니다.');
      this.course=validateCourse(await res.json());
      this.refresh(false); this.ready=true;
      window.addEventListener('hashchange',()=>this.refresh(true));
      await this.$nextTick();
      document.querySelector('#profile-slot').innerHTML=instructor;
      this.scrollHome();
      if(localAuthor) await this.connectEditor();
    } catch(error){this.error='강의 노트를 여는 중 오류가 발생했습니다. '+error.message;}
  },
  refresh(scroll){
    const previous=this.lesson?.id;
    Object.assign(this,readRoute(location.hash,this.course,localAuthor));
    this.homePart=location.hash.replace(/^#\/?/,'');
    if(this.page!=='home'){
      if(previous!==this.lesson.id || !this.openTopic)this.openTopic=this.lesson.id;
      if(this.page!=='editor' && !this.intro){this.last=[this.lesson.id,this.section.id];storageSet('last',this.last);}
      if(scroll && innerWidth<1050)this.navOpen=false;
    }
    document.title=this.page==='home'?'돌범이 풀어주는 백엔드 첫 실습 · 강의 노트 2':(this.intro?'수강 후 할 수 있는 일':this.section.title)+' · 돌범의 백엔드 첫 실습';
    document.getElementById('zoom-view')?.close();
    if(scroll)this.$nextTick(()=>{
      if(this.page==='home')this.scrollHome();
      else {
        window.scrollTo(0,0);
        const strip=document.querySelector('.sub-strip'), active=strip?.querySelector('[aria-current=step]');
        if(active)strip.scrollLeft=active.offsetLeft-strip.offsetLeft-(strip.clientWidth-active.clientWidth)/2;
      }
    });
  },
  scrollHome(){
    if(this.page!=='home')return;
    if(['instructor','curriculum'].includes(this.homePart))document.getElementById(this.homePart)?.scrollIntoView();
    else window.scrollTo(0,0);
  },
  navigate(page,id,section){const next=route(page,id,section);if(location.hash!==next)location.hash=next;},
  togglePresent(){if(this.page==='home')this.navigate('present',this.course.lessons[0].id,'intro');else this.navigate(this.present?'lesson':'present',this.lesson.id,this.intro?'case':this.section.id);},
  move(delta){
    if(this.intro){if(delta>0)this.navigate('present',this.course.lessons[0].id,'case');return;}
    const entries=this.course.lessons.flatMap(l=>l.sections.map(s=>[l.id,s.id]));
    const i=entries.findIndex(([id,sec])=>id===this.lesson.id && sec===this.section.id);
    if(i===0 && delta<0 && this.present){this.navigate('present',this.lesson.id,'intro');return;}
    const next=entries[i+delta];if(next)this.navigate(this.page,...next);
  },
  async fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{/* Browser may reserve fullscreen. */}},
  shortcut(e){
    if(!this.ready || e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey ||
       e.target.closest?.('input,textarea,select,[contenteditable=true],dialog[open]'))return;
    const key=e.key.toLowerCase();
    if(key==='p'){e.preventDefault();this.togglePresent();}
    else if(key==='f'){e.preventDefault();this.fullscreen();}
    else if(key==='escape'){if(this.navOpen)this.navOpen=false;}
    else if(this.present && ['arrowleft','arrowright'].includes(key)){e.preventDefault();this.move(key==='arrowright'?1:-1);}
  },
  toggleDone(){const k=this.lesson.id+'/'+this.section.id;this.done[k]=!this.done[k];storageSet('progress',this.done);},
  resetProgress(){if(confirm('2편의 학습 진도를 초기화할까요?')){this.done={};storageSet('progress',{});}},
  pause(){this.paused=!this.paused;storageSet('pause',this.paused);},
  zoom(){this.zoomNative=false;this.zoomSrc=this.art(this.lesson.id,this.section.id)+this.still;document.querySelector('#zoom-view').showModal();},
  async handleCopy(event){
    const button=event.target.closest('.command-copy');if(!button)return;
    const ok=await writeClipboard(button.dataset.copyValue);
    button.dataset.copyState=ok?'copied':'error';const label=button.querySelector('.command-copy-label');
    const normal=button.dataset.copyKind==='block'?'전체 복사':'복사';
    if(label)label.textContent=ok?'복사됨':'복사 실패';
    setTimeout(()=>{delete button.dataset.copyState;if(label)label.textContent=normal;},1400);
  },
  edit(){if(localAuthor)this.navigate(this.page==='editor'?'lesson':'editor',this.lesson.id,this.section.id);},
  async connectEditor(){
    const {createLocalCourseSync}=await import('./local-sync.js');
    sync=createLocalCourseSync({isDirty:()=>dirty,onState:state=>{this.syncState=state;},onRemote:(course,{force})=>{
      if(dirty&&!force)return false;
      dirty=false;this.course=course;this.refresh(false);storageSet('draft',null);return true;
    }});
    const saved=storageGet('draft',null);
    const connection=await sync.connect({draft:saved?.course,baseRevision:saved?.revision});
    if(connection.restoreDraft && saved?.course){
      this.course=validateCourse(saved.course);dirty=true;this.refresh(false);
      if(!sync.hasConflict)await this.saveNow();
    }
    setInterval(()=>{if(!document.hidden)void sync.poll();},4000);
  },
  draftChanged(){
    dirty=true;sync?.markEdited();storageSet('draft',{revision:sync?.revision,course:this.course});
    clearTimeout(timer);timer=setTimeout(()=>this.saveNow(),800);
  },
  async saveNow(){
    clearTimeout(timer);if(!sync || sync.hasConflict)return;
    const snapshot=makeCopy(this.course);
    try{
      validateCourse(snapshot);await sync.save(snapshot);
      if(JSON.stringify(snapshot)===JSON.stringify(this.course)){dirty=false;storageSet('draft',null);}
      else storageSet('draft',{revision:sync.revision,course:this.course});
    }catch(error){this.syncState={...sync.state,message:error.message};}
  },
  async useFile(){try{await sync.useFileVersion();}catch(error){this.syncState={...sync.state,message:error.message};}},
  async keepDraft(){try{await sync.keepBrowserVersion(makeCopy(this.course));dirty=false;storageSet('draft',null);}catch(error){this.syncState={...sync.state,message:error.message};}},
}));
Alpine.start();
