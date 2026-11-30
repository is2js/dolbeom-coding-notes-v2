import {existsSync,readFileSync,statSync} from 'node:fs';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {stages,validateCourse} from '../src/course.js';
const dist=process.argv[2]==='dist';
const base=resolve(dist?'dist':'public');
const file=path=>{const target=join(base,path);assert.ok(existsSync(target)&&statSync(target).isFile(),'파일 누락: '+path);return target;};
const course=validateCourse(JSON.parse(readFileSync(file('data/course.json'),'utf8')));
assert.deepEqual(course.lessons.map(l=>l.id),Object.keys(stages));
for(const lesson of course.lessons){
  const topic='art/'+lesson.id+'/';
  for(const key of ['topic','case',...lesson.sections.map(s=>s.id),'recap']){
    for(const suffix of ['.svg','-thumb.svg'])file(topic+key+suffix);
  }
  const stage=stages[lesson.id][0];
  file('practice/downloads/'+stage+'.zip');file('practice/'+stage+'/README.md');
  for(const body of [lesson.case.body,...lesson.sections.map(s=>s.body),lesson.closing]){
    for(const match of body.matchAll(/\]\(\.\/([^ )#]+)(?:#[^)]*)?\)/g))file(match[1]);
  }
}
for(const path of ['art/hero.svg','brand/social-preview.png','brand/portrait-bright.png','practice/preview/index.html'])file(path);
if(dist){
  const html=readFileSync(file('index.html'),'utf8');
  const assets=[...html.matchAll(/(?:src|href)="([^"]*assets\/[^"]+\.(?:js|css))"/g)].map(match=>match[1]);
  assert(assets.length>=2,'빌드된 JS/CSS 경로 확인');
  for(const url of assets)file(url.slice(url.lastIndexOf('assets/')));
}
console.log(course.lessons.length+'개 주제 · '+course.lessons.reduce((n,l)=>n+2+l.sections.filter(s=>!s.optional).length,0)+'개 학습 화면 · 아트·실습·링크 검사 통과');
