// Regenerate the independent, self-contained SVGs with: node scripts/generate-art.mjs
import { mkdir, mkdtemp, rmdir, unlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const destination = fileURLToPath(new URL('../public/art/', import.meta.url));
const ink = '#213d44';
const deep = '#31585e';
const green = '#297363';
const cream = '#fff9e9';
const amber = '#ecc777';
const shadow = '#79a49c';
const paper = ['#fffdf2', '#f3edd6', '#cdcfbc'];
const mint = ['#dcf4e6', '#9fceba', '#72aa9c'];
const teal = ['#b1e2d0', '#6cab99', '#42877d'];
const blue = ['#d6e8ed', '#99bfcb', '#75a2ae'];
const gold = ['#fce8ad', '#ebcb83', '#c4a065'];
const night = ['#648589', '#42676c', '#34545c'];

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const num = value => +value.toFixed(2);
function pose(x, y, scale, body) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' + body + '</g>'; }
function rect(x, y, width, height, fill, radius = 0, extra = '') {
  return '<rect x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" rx="' + radius + '" fill="' + fill + '" ' + extra + '/>';
}
function ellipse(x, y, rx, ry, fill, extra = '') {
  return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" ' + extra + '/>';
}
function line(x1, y1, x2, y2, color = ink, width = 2) {
  return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="' + color + '" stroke-width="' + width + '" fill="none"/>';
}
function pathShape(d, fill = 'none', extra = '') { return '<path d="' + d + '" fill="' + fill + '" ' + extra + '/>'; }
function letters(x, y, value, size = 17, color = ink, anchor = 'start', bold = 700) {
  return '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '" font-size="' + size + '" font-weight="' + bold + '" stroke="none" fill="' + color + '">' + escape(value) + '</text>';
}
function poly(points, fill, extra = '') {
  return '<polygon points="' + points.map(pt => pt.map(num).join(',')).join(' ') + '" fill="' + fill + '" ' + extra + '/>';
}
function ground(x, y, z = 0) { return [num((x-y)*.92), num((x+y)*.445-z)]; }
function box(x, y, width, depth, z, height, colors) {
  const p = (a,b,c) => ground(x+a, y+b, z+c);
  const top = [p(0,0,height),p(width,0,height),p(width,depth,height),p(0,depth,height)];
  return poly([top[3],top[2],p(width,depth,0),p(0,depth,0)],colors[1])
    + poly([top[2],top[1],p(width,0,0),p(width,depth,0)],colors[2])
    + poly(top,colors[0]) + line(...p(2,depth-1,height-.8),...p(width-2,depth-1,height-.8),'#ffffff',1.1);
}
function onFace(x,y,z,body) {
  return '<g transform="matrix(.92 .445 0 1 ' + ground(x,y,z).join(' ') + ')">' + body + '</g>';
}
function onTop(x,y,z,body) {
  return '<g transform="matrix(.92 .445 -.92 .445 ' + ground(x,y,z).join(' ') + ')">' + body + '</g>';
}
function pill(x,y,w,word,fill = '#fffdf3',size=15) {
  return rect(x,y,w,27,fill,13,'stroke-width="1.35"') + letters(x+w/2,y+18.5,word,size,ink,'middle');
}
function lines(x,y,widths,color = '#8dafaa',gap=9) {
  return widths.map((w,i)=>line(x,y+i*gap,x+w,y+i*gap,color,3.1)).join('');
}
function status(x,y,color = '#6ad3ab') {
  return ellipse(x,y,4.2,4.2,color,'stroke-width="1.2"') +
    ellipse(x,y,6.7,6.7,'none','class="art-motion beacon" stroke="' + color + '" stroke-width="1.25"');
}
function arrowPath(d,reverse=false) {
  const c=reverse ? '#a16142' : '#2e8278';
  return pathShape(d,'none','stroke="#fcfff7" stroke-width="10"') + pathShape(d,'none','stroke="' + c + '" stroke-width="3.4" marker-end="url(#PREFIX-' + (reverse?'back':'arrow') + ')"') +
    pathShape(d,'none','stroke="' + (reverse?'#f2bc7e':'#a8e2bf') + '" stroke-width="4.5" pathLength="100" stroke-dasharray="3 197" class="art-motion signal"');
}

// The floor and all solids use one projection, so their edges follow the same grid.
function plinth(size, accent) {
  const s=size;
  let result=ellipse(2,13,s*1.67,s*.74,shadow,'opacity=".19" stroke="none" filter="url(#PREFIX-shadow)"');
  result+=box(-s,-s,2*s,2*s,-10,10,accent);
  for (const x of [-s*.68,0,s*.68]) {
    result+=line(...ground(x,-s+4,0),...ground(x,s-4,0),accent[2],.75);
    result+=line(...ground(-s+4,x,0),...ground(s-4,x,0),accent[2],.75);
  }
  for(const [x,y] of [[-s+7,-s+7],[s-7,-s+7],[s-7,s-7],[-s+7,s-7]]) {
    const [a,b]=ground(x,y,0);
    result+=ellipse(a,b,2.4,1.2,'#75978a','stroke="none"');
  }
  return result;
}

function laptop(mode) {
  const colors=mode==='edit'||mode==='debug'||mode==='find' ? night : teal;
  let result=box(-62,-31,124,76,2,5,colors);
  let keyboard='';
  for(let row=0;row<3;row++) for(let col=0;col<12;col++) keyboard+=rect(2+col*8.2,3+row*7,6.2,4.7,'#b4c9bd',1,'stroke="#73978a" stroke-width=".65"');
  keyboard+=rect(40,25,29,9,colors[0],2,'stroke="#75958e" stroke-width=".85"');
  result+=onTop(-54,-8,7,keyboard);
  result+=box(-62,-35,124,6,7,94,colors);
  let display=rect(4,4,116,85,'#2a414a',3,'stroke="none"');
  const dark=['edit','debug','find','shell','query','source'].includes(mode);
  display+=rect(7,8,110,77,dark?'#304f58':'#fffcf1',2,'stroke="none"');
  display+=rect(7,8,110,10,dark?'#527278':'#cee5da',1,'stroke="none"');
  for(let n=0;n<3;n++) display+=ellipse(13+n*5,13,1.4,1.4,['#d99883','#e4c577','#80be9f'][n],'stroke="none"');
  if(dark) {
    const labels={edit:'main.py',debug:'main.py',find:'Keymap',query:'SELECT',shell:'>_',source:'<html>'};
    display+=letters(16,35,labels[mode],13.5,'#f5d89b');
    if(mode==='debug'){
      display+=rect(12,41,96,9,'#53776d',1,'stroke="none"')+status(17,45,'#ed927c');
    }
    display+=lines(25,46,[56,37,66,28], '#a4d4be',8);
    if(mode==='find') display+=pathShape('M82 38a7 7 0 1 0 0 .1M85 43l9 9','none','stroke="#f9dd97" stroke-width="3"');
  } else if(mode==='table'){
    display+=drawGrid(13,23,96,55,true);
  } else {
    const compact=mode==='two';
    for(let i=0;i<(compact?2:1);i++){
      const x=13+i*48; const width=compact?44:91;
      display+=rect(x,23,width,54,'#f4f9ec',3,'stroke="#8aa79b" stroke-width="1.3"')
        + rect(x+5,28,compact?11:18,4,i===1?amber:'#67a793',1.5,'stroke="none"')
        + letters(x+5,47,compact?(i?'Git':'WT'):'Git',compact?10:14,ink)
        + lines(x+5,54,[compact?24:46], '#8eac9e')
        +rect(x+5,63,compact?22:32,8,mode==='closed'?'#e6ce90':'#9acdb5',2,'stroke="none"');
    }
  }
  return result+onFace(-62,-29,101,display);
}
function drawGrid(x,y,w,h,highlight=false) {
  let body=rect(x,y,w,h,'#f9fbef',3,'stroke="#6e9891" stroke-width="1.4"')
    +rect(x+1,y+1,w-2,h*.22,'#b9dbcc',1,'stroke="none"');
  if(highlight) body+=rect(x+2,y+h*.5,w-4,h*.23,'#f8e4ac',1,'stroke="none"');
  for(const frac of [.25,.5,.75]) body+=line(x,y+h*frac,x+w,y+h*frac,'#87a99d',1);
  body+=line(x+w*.28,y,x+w*.28,y+h,'#87a99d',1);
  for(let i=0;i<3;i++) body+=line(x+w*.36,y+h*(.38+i*.24),x+w*(.68+i*.045),y+h*(.38+i*.24),'#688c7f',1.7);
  return body;
}
function rack(power=true) {
  let r=box(-38,-26,76,52,0,103,night);
  let face=rect(4,4,68,95,'#7fada5',3,'stroke-width="1.4"');
  for(let i=0;i<3;i++){
    const y=10+i*27;
    face+=rect(8,y,60,21,'#35545b',2,'stroke-width="1.3"') + rect(13,y+5,29,10,'#64857d',2,'stroke="none"');
    for(let j=0;j<5;j++)face+=line(15+j*5,y+7,15+j*5,y+13,'#2e5053',1.5);
    face+=power?status(59,y+11):ellipse(59,y+11,4,4,'#9ca5a0','stroke="none"');
  }
  r+=onFace(-38,26,103,face);
  r+=onTop(-24,-17,103,lines(0,2,[36,36,36,36], '#476b6b',6));
  return r;
}
function cylinder(type) {
  const pg=type==='pg'||type==='pg-new'; const vol=type==='volume';
  const tint=pg?blue:vol?gold:teal;
  let r=ellipse(0,-1,48,20,shadow,'opacity=".28" stroke="none"');
  for(let i=0;i<3;i++){
    const y=-12-i*25;
    r+=pathShape('M-43 '+(y-25)+'v24c0 20 86 20 86 0v-24z',tint[1])
      +pathShape('M25 '+(y-28)+'q7 -1 14 -5v29q-6 5 -14 7z',tint[2],'stroke="none"')
      +ellipse(0,y-24,43,14,tint[0]);
    r+=pathShape('M-36 '+(y-13)+'q5 4 13 6','none','stroke="#f4fff0" stroke-width="2.3"');
  }
  if(vol) r+=pathShape('M-14 -89h13l3 4h13v8h-29z','#fff9df','stroke-width="1.45"');
  else r+=pathShape('M-15 -89l7-4 10 5 9-4 7 3-16 8z',pg?'#467a91':'#398876','stroke="none"');
  if(type==='pg-new'){
    r+=ellipse(28,-23,14,14,gold[0])+pathShape('M22 -23h12M28 -29v12','none','stroke="#805b26" stroke-width="2.5"');
  }
  return r;
}
function fileSheet(kind) {
  const tint=kind==='sqlite'?teal:kind==='compose'?gold:kind==='config'?blue:paper;
  let r=box(-47,-8,89,11,1,102,tint);
  let face=rect(4,4,81,94,tint[0],2,'stroke-width="1.2"');
  face+=pathShape('M66 4v15h17',tint[1],'stroke-width="1.4"');
  const tokens={sqlite:'SQLite',compose:'YAML',config:'JSON',template:'{{ }}',html:'HTML',readme:'.md',python:'.py',dict:'{ }',sql:'SQL'};
  face+=letters(12,33,tokens[kind]??kind,16,ink);
  if(kind==='sqlite'||kind==='sql')face+=drawGrid(11,42,65,43,true);
  else if(kind==='template') face+=rect(12,42,59,26,'#d1e8d6',3,'stroke-dasharray="3 2" stroke-width="1.2"')+letters(17,59,'for',11,green)+lines(13,78,[39,49],'#87a99a',8);
  else face+=lines(13,46,[52,34,45,28,46],kind==='compose'?'#b09159':'#89a99c',8);
  return r+onFace(-47,3,103,face);
}
function card(variant){
  const t=variant==='open'||variant==='fields'?mint:paper;
  let r='';
  const single=(shift,label,color,open)=>{
    let surface=rect(4,4,91,65,'#fbfff3',4,'stroke-width="1.2"');
    surface+=rect(10,10,13,5,color[1],2,'stroke="none"')+letters(10,35,label,18)+lines(11,42,[32],'#84a499',6)
      +rect(10,53,40,10,color[0],2,'stroke-width=".9"')+pathShape(open?'M17 60l3 -3 3 3':'M17 57l3 3 3-3','none','stroke-width="1.3"');
    if(open) surface+=lines(55,53,[26,21],green,6);
    const body=box(-48,-4,99,6,6,74,color)+onFace(-48,2,80,surface);
    return pose(...shift,1,body);
  };
  if(variant==='pair') r+=single([-13,-32],'WT',gold,false);
  r+=single([0,0],'Git',t,variant==='open'||variant==='fields');
  return r;
}
function chip(){
  let r='';
  for(let i=-27;i<=27;i+=13.5) {
    r+=box(-42,i,12,5,1,3,gold)+box(30,i,14,5,1,3,gold)+box(i,30,5,14,1,3,gold)+box(i,-42,5,12,1,3,gold);
  }
  r+=box(-31,-31,62,62,4,15,night);
  const face=rect(4,4,46,46,'#b7d6c1',5,'stroke="#31595b" stroke-width="1.5"') + letters(27,33,'{ }',21,deep,'middle');
  return r+onTop(-27,-27,19,face);
}
function cargo(open=false){
  let r=box(-53,-30,106,60,1,59,blue);
  let front=rect(3,3,100,53,open?'#486e73':'#8bb8bb',2,'stroke-width="1.4"');
  if(open) front+=rect(9,8,37,42,'#bedcd2',2,'stroke-width="1"')+rect(52,8,44,42,'#d8e6d1',2,'stroke-width="1"')+lines(58,18,[29,23,29],'#718e89',9);
  else for(let x=7;x<101;x+=10) front+=line(x,7,x,52,'#4d868a',2)+line(x+2,7,x+2,51,'#c6e2d5',1.3);
  r+=onFace(-53,30,60,front);
  let roof=''; for(let x=5;x<98;x+=10)roof+=line(x,5,x,50,'#8caeb4',1.15);
  return r+onTop(-50,-26,60,roof);
}
function keyboard(){
  let r=box(-63,-29,126,58,0,8,night); let keys='';
  for(let row=0;row<3;row++) for(let col=0;col<8;col++)keys+=rect(3+col*14,2+row*12,12,10,(col===1&&row===2)||(col===6&&row===0)?amber:'#d2e3d4',2,'stroke-width="1.25"');
  keys+=rect(29,39,56,7,'#d2e3d4',2,'stroke-width="1"');return r+onTop(-58,-24,8,keys);
}
function stack(){
  let r=''; for(let i=0;i<3;i++)r+=box(-39,-36,78,72,i*16,9,[blue,mint,gold][i]);
  const c=pathShape('M13 20h23v-8l14 10-14 10v-7H13z',green,'stroke="none"');
  return r+onTop(-28,-25,41,c);
}
function folder(){
  let r=box(-46,-9,92,14,0,68,gold);
  r+=onFace(-46,5,68,pathShape('M0 12h30l6 6h54v49H0z','#eec978')+lines(9,38,[45,29],'#b19155',8));
  r+=pose(13,-16,.65,fileSheet('python'));
  r+=onFace(-46,10,42,pathShape('M0 0h31l7 4h54v37H0z','#f2d897')+rect(9,12,30,11,'#fff2c8',1,'stroke-width=".9"'));
  return r;
}
function tableView(){
  let r=box(-58,-7,116,10,1,87,mint);
  return r+onFace(-58,3,88,drawGrid(5,6,106,74,true));
}
function toggle(open){
  let r=box(-43,-8,86,15,2,53,teal);
  let f=rect(5,5,76,42,'#e4f1dd',5,'stroke-width="1.2"')+rect(15,13,55,24,open?'#81bca6':'#acbdb4',12,'stroke-width="1.5"');
  f+=ellipse(open?57:28,25,9,9,cream,'stroke-width="1.5"');
  return r+onFace(-43,7,55,f);
}
function lens(){
  let r=box(-22,-18,44,36,1,6,gold);
  r+=pathShape('M15 -43l29 27-9 11-31-29z','#dcb77a') + ellipse(-4,-60,32,34,'#8abdb1')
    +ellipse(-4,-60,25,27,'#e2f0df')+pathShape('M-19 -66q2-10 12-13','none','stroke="#fffef2" stroke-width="4"')
    +lines(-14,-57,[23,15],'#7f9f90',7);
  return r;
}
function documentStack(){
  return pose(-7,-14,.82,fileSheet('template')) + pose(7,1,.82,fileSheet('html'));
}
function globe(){
  let r=box(-21,-18,42,36,0,7,teal)+pathShape('M-5 -8v-26h8v26z','#90b9a8');
  r+=ellipse(0,-61,33,34,'#c9e7d8')+ellipse(0,-61,15,34,'none','stroke="#679a8c" stroke-width="1.8"')
    +pathShape('M-32 -61h64M-27 -78q26 9 53 0M-28 -45q28 -9 55 0','none','stroke="#679a8c" stroke-width="1.65"');
  return r;
}

function makeObject(spec) {
  const [type, mode] = spec.split(':');
  switch(type) {
    case 'laptop': return laptop(mode);
    case 'card': return card(mode);
    case 'file': return fileSheet(mode);
    case 'rack': return rack(mode !== 'off');
    case 'db': return cylinder(mode);
    case 'box': return cargo(mode==='open');
    case 'switch': return toggle(mode==='on');
    case 'chip': return chip();
    case 'keyboard': return keyboard();
    case 'layers': return stack();
    case 'folder': return folder();
    case 'table': return tableView();
    case 'lens': return lens();
    case 'output': return documentStack();
    case 'globe': return globe();
    default: throw new Error('Missing drawing for '+spec);
  }
}

// Objects, labels and direction belong to individual sections. Types are reused
// as a visual vocabulary, like recurring props in successive classroom shots.
const item=(spec,label)=>({spec,label});
const scene=(title,caption,objects,verbs=[],layout='flow')=>({title,caption,objects,verbs,layout});
const I=item;
const book={
  'alpine-cards': {
    topic:scene('브라우저 안에 있는 카드','화면에 표시할 내용과 버튼의 상태를 따로 읽습니다.',[I('file:config','카드 목록'),I('laptop:two','브라우저'),I('switch:on','펼침 상태')],['표시','클릭']),
    case:scene('08강에서 만든 두 장','같은 HTML을 열면 윈도우 터미널 카드와 Git 카드가 보입니다.',[I('folder','git-practice'),I('laptop:two','나의 강의 카드')],['열기']),
    fields:scene('데이터 한 묶음이 카드 한 장','title · minutes · description이 제목·시간·설명을 채웁니다.',[I('file:config','lesson'),I('card:fields','Git · 25분')],['값 연결']),
    toggle:scene('카드마다 따로 여는 설명','한 장의 버튼을 누르면 해당 카드의 open 값만 바뀝니다.',[I('switch:off','open = false'),I('card:open','설명 펼침'),I('switch:on','open = true')],['클릭','상태 확인']),
    recap:scene('내용을 바꾸는 일, 펼치는 일','데이터를 고치면 글이 바뀌고 버튼을 누르면 보이는 범위가 바뀝니다.',[I('card:pair','카드 두 장'),I('switch:on','각 카드의 open')],['상태 분리'])
  },
  pycharm:{
    topic:scene('같은 프로젝트, Python 작업대','기존 폴더에서 파일을 열고 Python 실행을 따라갑니다.',[I('folder','실습 폴더'),I('laptop:edit','PyCharm'),I('keyboard','VS Code 키맵')],['열기','조작']),
    case:scene('폴더는 그대로 열기','PyCharm에서 기존 프로젝트 폴더를 선택합니다.',[I('folder','git-practice'),I('laptop:edit','프로젝트 열기')],['Open']),
    environment:scene('프로젝트의 Python 고르기','PyCharm의 인터프리터를 이 폴더의 가상환경에 연결합니다.',[I('file:python','Python'),I('folder','.venv'),I('laptop:edit','인터프리터')],['환경 생성','선택']),
    keymap:scene('익숙한 키로 원하는 곳 찾기','VS Code 키맵으로 파일·내용·정의 위치를 찾아봅니다.',[I('keyboard','VS Code 키맵'),I('lens','파일과 내용 찾기')],['검색']),
    debug:scene('실행이 멈추는 한 줄','중단점을 찍고 디버그로 실행해 그 시점의 값을 살펴봅니다.',[I('laptop:debug','중단점'),I('lens','변숫값 확인')],['일시 정지']),
    recap:scene('편집에서 실행까지','파일을 고른 뒤 코드를 실행하고 멈춘 지점에서 값을 확인합니다.',[I('keyboard','파일 찾기'),I('file:python','Python 파일'),I('laptop:debug','실행과 확인')],['선택','실행'])
  },
  fastapi:{
    topic:scene('카드 한 장의 왕복','브라우저의 카드가 API를 거쳐 서버 메모리에 도착합니다.',[I('laptop:two','브라우저'),I('rack','FastAPI'),I('chip','메모리')],['POST','저장']),
    case:scene('클릭한 카드가 서버로','카드 내용을 브라우저 밖의 Python 프로세스에 보냅니다.',[I('card:open','Git 카드'),I('rack','FastAPI 서버')],['POST']),
    boot:scene('로컬 서버를 처음 켜기','가상환경의 Python으로 FastAPI를 실행하고 브라우저로 접속합니다.',[I('laptop:shell','터미널'),I('rack','127.0.0.1:8000'),I('globe','브라우저')],['실행','접속 주소']),
    post:scene('POST로 한 장 저장하기','JSON 본문을 읽은 FastAPI가 카드에 ID를 붙여 딕셔너리에 담습니다.',[I('card:open','전송할 카드'),I('chip','Python dict')],['POST']),
    'get-restart':scene('새로고침과 서버 재시작','브라우저는 서버에 다시 묻고, 서버 프로세스가 끝나면 메모리는 비워집니다.',[I('laptop:two','GET 요청'),I('chip','서버 메모리'),I('rack:off','재시작하면 초기화')],['조회','프로세스 종료']),
    recap:scene('같은 경로, 다른 요청','POST로 보낸 카드를 GET으로 다시 읽습니다.',[I('laptop:two','브라우저'),I('rack','/api/lessons')],['POST','GET'],'roundtrip')
  },
  sqlite:{
    topic:scene('종료 뒤에도 남는 데이터','서버는 SQLite 파일에 쓰고 같은 파일에서 다시 읽습니다.',[I('rack','FastAPI'),I('file:sqlite','SQLite 파일'),I('table','lessons 표')],['열기','조회']),
    case:scene('메모리에서 디스크 파일로','서버 프로세스가 끝나도 DB 파일은 작업 폴더에 남습니다.',[I('chip','서버 메모리'),I('file:sqlite','cards.sqlite3')],['저장 위치']),
    table:scene('필드가 표의 열이 되기까지','카드 한 장은 lessons 테이블의 행 하나로 들어갑니다.',[I('card:fields','카드의 필드'),I('table','lessons 테이블')],['한 행']),
    'save-read':scene('같은 API에서 쓰고 읽기','등록 요청은 INSERT, 목록 요청은 SELECT를 실행합니다.',[I('rack','같은 API'),I('file:sqlite','SQLite 파일')],['INSERT','SELECT'],'roundtrip'),
    restart:scene('서버를 다시 켜서 확인하기','기존 DB 파일을 다시 열면 추가했던 카드가 그대로 보입니다.',[I('rack:off','서버 종료'),I('file:sqlite','남아 있는 파일'),I('laptop:two','재실행 후 조회')],['보관','다시 읽기']),
    recap:scene('파일 안에 남는 한 행','카드 제목을 조회해 브라우저에 표시한 데이터와 대조합니다.',[I('file:sqlite','SQLite'),I('table','저장된 행'),I('card:open','보이는 카드')],['SELECT','표시'])
  },
  docker:{
    topic:scene('이미지에서 컨테이너까지','이미지는 실행 재료이고, 컨테이너는 그 이미지로 만든 실행 환경입니다.',[I('layers','이미지'),I('box','컨테이너')],['실행']),
    case:scene('DB 프로그램의 실행 환경','개발 PC에서 분리된 컨테이너 안에 서비스를 띄웁니다.',[I('laptop:shell','개발 PC'),I('box:open','컨테이너 안')],['docker']),
    setup:scene('Windows에서 Docker 준비하기','WSL 2와 Docker Desktop을 확인하고 터미널에서 엔진에 연결합니다.',[I('laptop:shell','PowerShell'),I('layers','WSL 2'),I('rack','Docker 엔진')],['확인','엔진 연결']),
    container:scene('이미지로 첫 컨테이너 실행하기','이미지를 받아 컨테이너를 실행하고 출력 메시지를 확인합니다.',[I('layers','hello-world'),I('box:open','컨테이너'),I('laptop:shell','실행 로그')],['run','출력']),
    'compose-map':scene('접속 포트와 보관 공간','포트는 컨테이너로 들어가는 주소이고 볼륨은 데이터를 보관합니다.',[I('globe','로컬 포트'),I('box:open','DB 컨테이너'),I('db:volume','이름 있는 볼륨')],['포트 연결','저장']),
    recap:scene('Compose로 실행 방법 기록하기','서비스·포트·볼륨 설정을 파일에 모아 같은 환경을 다시 띄웁니다.',[I('file:compose','compose.yaml'),I('box','서비스'),I('db:volume','볼륨')],['설정 적용','연결'])
  },
  postgres:{
    topic:scene('저장소를 옮겨도 같은 카드','SQLite의 행을 PostgreSQL로 옮겨 같은 카드 화면에 표시합니다.',[I('file:sqlite','SQLite'),I('db:pg','PostgreSQL'),I('laptop:two','같은 카드 화면')],['이전','조회']),
    case:scene('파일 DB에서 서버 DB로','직접 추가한 카드까지 PostgreSQL의 테이블로 가져옵니다.',[I('file:sqlite','cards.sqlite3'),I('db:pg','PostgreSQL')],['행 옮기기']),
    connect:scene('실행 중인 DB에 접속하기','FastAPI는 로컬로 공개한 포트로 PostgreSQL에 연결합니다.',[I('rack','FastAPI'),I('box:open','DB 컨테이너')],['5432']),
    migrate:scene('양쪽의 수와 제목 대조하기','이전 스크립트를 실행한 뒤 같은 행이 들어갔는지 살펴봅니다.',[I('file:sqlite','원본 행'),I('file:python','migrate.py'),I('db:pg','이전된 행')],['읽기','저장']),
    persistence:scene('컨테이너를 다시 만들어도','같은 볼륨을 연결하면 새 컨테이너에서도 기록한 카드가 보입니다.',[I('box','기존 컨테이너'),I('db:volume','보존한 볼륨'),I('box:open','새 컨테이너')],['보관','재연결']),
    recap:scene('같은 버튼으로 새 DB 확인','같은 API를 통해 PostgreSQL에 카드를 추가하고 목록에서 다시 찾습니다.',[I('card:open','새 카드'),I('db:pg','PostgreSQL')],['등록','조회'],'roundtrip')
  },
  'db-tools':{
    topic:scene('같은 카드가 저장된 자리','두 데이터 소스를 IDE에 연결해 표의 행을 직접 살펴봅니다.',[I('file:sqlite','파일 DB'),I('laptop:table','PyCharm'),I('db:pg','서버 DB')],['연결','연결'],'compare'),
    case:scene('화면의 Git 카드를 DB에서 찾기','수강생에게 보이는 카드가 데이터베이스에서 어떤 행인지 찾아봅니다.',[I('card:open','브라우저의 Git'),I('table','표에서 찾은 Git')],['대조']),
    sources:scene('두 가지 데이터 소스','SQLite는 파일 경로로, PostgreSQL은 접속 정보로 엽니다.',[I('folder','SQLite 파일 경로'),I('laptop:table','Database 창'),I('db:pg','서버 접속 정보')],['연결','연결'],'compare'),
    query:scene('SQL로 원하는 열 읽기','두 연결에서 SELECT를 실행해 제목과 강의 시간을 읽습니다.',[I('laptop:query','SQL 콘솔'),I('table','쿼리 결과')],['SELECT']),
    compare:scene('새 카드는 어느 쪽에 있을까?','이전 뒤 PostgreSQL에 추가한 카드는 그 DB에서만 조회됩니다.',[I('file:sqlite','이전 시점의 SQLite'),I('lens','카드 제목 대조'),I('db:pg-new','새 카드가 있는 DB')],['조회','조회'],'compare'),
    recap:scene('접속해서 직접 확인하기','데이터 소스를 선택하고 쿼리 결과와 화면을 나란히 봅니다.',[I('db:pg','데이터 소스'),I('table','SELECT 결과'),I('card:open','강의 카드')],['조회','대조'])
  },
  jinja:{
    topic:scene('서버가 완성한 HTML','DB에서 읽은 값을 서버 템플릿에 넣어 완성된 카드 페이지를 보냅니다.',[I('db:pg','저장한 값'),I('file:template','Jinja2'),I('laptop:two','카드 화면')],['데이터','HTML']),
    case:scene('카드 제목이 이미 들어 있는 HTML','브라우저가 받은 페이지 소스 안에서 Git 제목을 찾아봅니다.',[I('file:html','서버의 HTML 응답'),I('laptop:source','페이지 소스 보기')],['확인']),
    context:scene('서버의 데이터를 템플릿에','FastAPI가 조회한 lessons 목록을 템플릿의 context에 넣습니다.',[I('db:pg','lessons 목록'),I('rack','FastAPI'),I('file:template','템플릿 context')],['조회','전달']),
    loop:scene('행마다 한 장의 카드 만들기','서버에서 for 반복문과 출력 표현식으로 카드 HTML을 만듭니다.',[I('table','여러 행'),I('file:template','for · {{ }}'),I('card:pair','완성된 카드')],['반복','채우기']),
    'toggle-source':scene('내용은 서버, 펼침은 브라우저','HTML에는 제목과 설명이 들어 있고 각 버튼은 Alpine의 open 값을 바꿉니다.',[I('file:html','완성된 HTML'),I('laptop:two','브라우저'),I('switch:on','Alpine · open')],['응답','클릭']),
    recap:scene('한 장의 카드가 도착하는 길','PostgreSQL에서 찾은 값이 Jinja를 거쳐 브라우저의 카드가 됩니다.',[I('db:pg','카드 한 행'),I('output','서버 렌더링'),I('card:open','설명 펼치기')],['조합','전달'])
  }
};

function defs() {
  return `<defs>
    <linearGradient id="PREFIX-paper" x2=".92" y2="1"><stop stop-color="#f5fcf5"/><stop offset=".52" stop-color="#e8f5ed"/><stop offset="1" stop-color="#d8ece1"/></linearGradient>
    <radialGradient id="PREFIX-fade"><stop offset=".15" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
    <mask id="PREFIX-mask"><rect width="760" height="550" fill="url(#PREFIX-fade)"/></mask>
    <pattern id="PREFIX-grid" width="64" height="31" patternUnits="userSpaceOnUse"><path d="M0 0l64 31M0 31L64 0" fill="none" stroke="#78ac9d" stroke-width="1"/></pattern>
    <filter id="PREFIX-shadow" x="-.3" y="-.5" width="1.6" height="2"><feGaussianBlur stdDeviation="4"/></filter>
    <marker id="PREFIX-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M1 1L9 5 1 9 3 5Z" fill="#2e8278"/></marker>
    <marker id="PREFIX-back" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M1 1L9 5 1 9 3 5Z" fill="#a16142"/></marker>
  </defs>
  <style>
    text{font-family:Pretendard,"Malgun Gothic","Apple SD Gothic Neo",system-ui,sans-serif}
    .signal{animation:travel 4.6s linear infinite}
    .beacon{animation:beacon 3.8s ease-in-out infinite}
    @keyframes travel{0%,8%{stroke-dashoffset:3;opacity:0}18%,69%{opacity:1}85%,100%{stroke-dashoffset:-102;opacity:0}}
    @keyframes beacon{0%,100%{opacity:.22}48%{opacity:.9}}
    #still:target ~ g .art-motion{animation:none!important}
    #still:target ~ g .signal{opacity:0}
    @media(prefers-reduced-motion:reduce){.art-motion{animation:none!important}.signal{opacity:0}}
  </style><g id="still"/>`;
}
function background() {
  return rect(0,0,760,550,'url(#PREFIX-paper)',0,'stroke="none"')+
    rect(0,30,760,480,'url(#PREFIX-grid)',0,'mask="url(#PREFIX-mask)" opacity=".43" stroke="none"');
}
function linkPoints(start,end,bend=0) {
  const [a,b]=start, [c,d]=end, mid=(a+c)/2;
  return 'M'+a+' '+b+'L'+(mid-14)+' '+(b+bend)+'Q'+mid+' '+(b+bend)+' '+(mid+11)+' '+(b+bend+Math.sign(d-b)*5)+'L'+c+' '+d;
}
function node({x,y,scale,entry},index,compact=false) {
  const floor=[mint,paper,blue][index%3];
  let r=pose(x,y,scale,plinth(58,floor)+makeObject(entry.spec));
  if(!compact) {
    const labelWidth=Math.max(76,Math.min(200,[...entry.label].reduce((n,c)=>n+(/[가-힣]/.test(c)?15:8),29)));
    const top=y+60*scale;
    r+=line(x,top-3,x,top+12,'#7a9e92',1.5)+ellipse(x,top-3,2,2,'#50776b','stroke="none"')
      +pill(x-labelWidth/2,top+12,labelWidth,entry.label,'#f8fcf0',15);
  }
  return r;
}
function stamp(x,y,label) {
  const w=label.length*9+28;
  return rect(x-w/2,y-10,w,20,'#f2f7e9',9,'stroke="#95b6a7" stroke-width=".9"')+letters(x,y+4.5,label,12,'#37675e','middle');
}
function renderScene(key, data){
  const count=data.objects.length;
  const slots=count===2 ? [[182,300,1.38],[574,327,1.38]] : [[127,323,1.08],[380,242,1.12],[633,323,1.08]];
  const nodes=data.objects.map((entry,i)=>({entry,x:slots[i][0],y:slots[i][1],scale:slots[i][2]}));
  let wires='',stamps='';
  if(count===2){
    wires+=arrowPath(linkPoints([284,300],[444,315],-9));
    stamps+=stamp(373,267,data.verbs[0]);
    if(data.layout==='roundtrip'){
      wires+=arrowPath(linkPoints([471,354],[287,332],4),true);
      stamps+=stamp(378,357,data.verbs[1]);
    }
  } else {
    wires+=arrowPath(linkPoints([210,305],[278,256],-10));
    wires+=data.layout==='compare' ? arrowPath(linkPoints([550,305],[482,256],-10),true) : arrowPath(linkPoints([467,254],[549,303],1));
    stamps+=stamp(247,254,data.verbs[0]) + stamp(513,254,data.verbs[1]);
  }
  const title=letters(36,57,data.title,29,ink,'start',790);
  const rule=line(37,78,76,78,'#4f9d82',4)+ellipse(84,78,2,2,amber,'stroke="none"');
  const diagram=wires+nodes.map((n,i)=>node(n,i)).join('')+stamps;
  const foot=line(36,470,724,470,'#a9c8b7',1)+rect(37,497,5,17,'#62a98c',2,'stroke="none"')+
    letters(54,511,data.caption,17,deep,'start',610);
  return frame(key,data.title,data.caption,title+rule+diagram+foot);
}
function frame(key,title,desc,content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="topic-art-svg section-art-svg" viewBox="0 0 760 550" role="img" aria-labelledby="${key}-title ${key}-desc" focusable="false">
  <title id="${key}-title">${escape(title)}</title>
  <desc id="${key}-desc">${escape(desc)}</desc>
  ${defs()}
  <g stroke="${ink}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">
  ${background()}
  ${content}
  </g></svg>\n`.replaceAll('PREFIX',key);
}

// Navigation uses its own reduced forms. Code lines, keyboard keys and database
// rows are edited down to a handful of strong marks at 40–56 displayed pixels.
function icon(spec){
  const [type,variant]=spec.split(':');
  switch(type){
    case 'laptop': {
      const t=variant==='two'||variant==='table'?mint:night;
      const screen=variant==='table'?drawGrid(-14,-22,26,16,true)
        :variant==='two'?rect(-13,-22,10,13,'#ffe8b9',1,'stroke-width=".65"')+rect(0,-22,10,13,'#d8edc8',1,'stroke-width=".65"')
        :lines(-12,-19,[15,11],cream,5);
      return pathShape('M-18 -29l31 4 1 23-32-6z',t[2])+rect(-17,-26,31,24,t[1],2)+screen+
        pathShape('M-17 -2l29 1 8 6-33-1-7-5z',t[0]);
    }
    case 'card':
      return (variant==='pair'?rect(-20,-28,26,25,gold[0],3):'')+rect(-15,-23,31,28,paper[0],3)+
        rect(-11,-18,9,4,teal[1],1,'stroke="none"')+lines(-11,-9,[17],deep,5)+rect(-11,-3,13,5,variant==='open'?mint[1]:amber,1,'stroke="none"');
    case 'rack':
      return box(-10,-6,20,12,0,30,night)+onFace(-10,6,30,[5,13,21].map(y=>rect(2,y,15,5,night[0],1,'stroke-width=".6"')+ellipse(14,y+2,1,1,variant==='off'?'#dbac98':'#a8edb6','stroke="none"')).join(''));
    case 'db':{
      const t=variant==='volume'?gold:blue;
      const body=[-1,-9,-17].map(y=>pathShape('M-14 '+(y-5)+'v7c0 7 28 7 28 0v-7z',t[1])+ellipse(0,y-5,14,5,t[0])).join('');
      return variant==='pg-new'?body+ellipse(10,0,6,6,gold[0])+pathShape('M7 0h6M10 -3v6','none','stroke-width="1.3"'):body;
    }
    case 'file':{
      const t=variant==='sqlite'?mint:variant==='compose'?gold:paper;
      const fold=pathShape('M-10 -26h17l8 9v21h-25z',t[0])+pathShape('M7 -26v9h8',t[1]);
      return fold+(variant==='sqlite'?drawGrid(-7,-11,18,11,true):variant==='template'?letters(0,-2,'{ }',10,deep,'middle'):lines(-6,-11,[14,10],deep,5));
    }
    case 'box':
      return box(-14,-7,28,14,0,16,blue)+onFace(-14,7,16,[3,8,13,18,23].map(x=>line(x,3,x,14,variant==='open'?'#41776b':'#628e96',1.4)).join(''));
    case 'chip':
      return line(-17,-16,18,1,amber,5)+line(-17,2,17,-15,amber,5)+box(-10,-10,20,20,0,8,night)+onTop(-7,-7,8,rect(1,1,12,12,mint[0],2,'stroke-width="1"'));
    case 'switch':
      return rect(-17,-18,35,17,variant==='on'?mint[1]:blue[1],9)+ellipse(variant==='on'?9:-8,-9,6,6,cream);
    case 'keyboard':
      return box(-15,-8,30,16,0,3,night)+onTop(-13,-7,3,[0,5,10,15,20].map(x=>rect(x,2,3.5,4,cream,.6,'stroke="none"')).join('')+rect(6,9,13,2,gold[1],1,'stroke="none"'));
    case 'layers':return [0,6,12].map((z,i)=>box(-12,-10,24,20,z,3,[blue,mint,gold][i])).join('');
    case 'folder':return pathShape('M-17 -19h12l4 4h17v18h-33z',gold[1])+pathShape('M-16 -10h11l3 3h18l-2 12h-29z',gold[0]);
    case 'table':return drawGrid(-18,-23,37,27,true);
    case 'lens':return line(4,-10,15,3,deep,5)+ellipse(-3,-17,10,11,mint[0])+pathShape('M-8 -19q0-4 4-5','none','stroke="white"');
    case 'output':return rect(-11,-26,20,24,gold[0],1)+rect(-6,-21,22,25,paper[0],1)+lines(-2,-12,[11,8],teal[2],5);
    case 'globe':return box(-7,-5,14,10,0,3,teal)+ellipse(0,-15,13,14,mint[0])+ellipse(0,-15,5,14,'none','stroke-width="1"')+line(-12,-15,12,-15,green,1);
    default:throw new Error(type);
  }
}
function makeThumb(data){
  const objects=data.objects;
  const pair=objects.length===2;
  const navSlots=pair?[[46,70,1.73],[111,66,1.73]]:[[32,72,1.34],[80,54,1.38],[127,72,1.34]];
  let thumb=pathShape('M7 72l74-38 72 35-72 35z','#dfefe1','stroke="none"')+
    (pair?pathShape('M56 65l23-11 22 10m-8-1 8 1-4-6','none','stroke="#619b86" stroke-width="2.9"'):pathShape('M42 69l36-18 36 17','none','stroke="#619b86" stroke-width="2.9"'));
  for(let i=0;i<objects.length;i++)thumb+=pose(...navSlots[i],icon(objects[i].spec));
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 112" role="img" focusable="false"><title>'+escape(data.title)+'</title><g stroke="'+ink+'" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+thumb+'</g></svg>\n';
}
function hero(){
  // Three instruments sit on a continuous circuit, with a backplane under each.
  let art='';
  const units=[
    {x:136,y:280,scale:1.08,entry:I('laptop:two','브라우저')},
    {x:375,y:211,scale:1.24,entry:I('rack','FastAPI')},
    {x:603,y:294,scale:1.34,entry:I('db:pg','데이터베이스')},
    {x:365,y:400,scale:.91,entry:I('file:template','HTML 템플릿')}
  ];
  art+=arrowPath('M220 259L285 229')+arrowPath('M466 219L503 237 519 243')+
    arrowPath('M551 342L468 382')+arrowPath('M288 382L210 347 185 335');
  for(const [i,n] of units.entries()) art+=node(n,i,i===1);
  art+=pathShape('M434 106l23 -13h14','none','stroke="#71988b" stroke-width="1.5"')
    +ellipse(434,106,2.1,2.1,green,'stroke="none"')
    +pill(471,79,83,'FastAPI','#f8fcf0',15);
  return frame('v2-workbench','강의 카드가 서버를 거치는 길','브라우저, FastAPI, 데이터베이스, HTML 템플릿을 연결한 민트색 작업대.',art);
}

await mkdir(destination,{recursive:true});
await writeFile(path.join(destination,'hero.svg'),hero());
for(const [topic,sections] of Object.entries(book)){
  const folder=path.join(destination,topic);
  await mkdir(folder,{recursive:true});
  for(const [id,data] of Object.entries(sections)){
    const key='v2-'+topic+'-'+id;
    await writeFile(path.join(folder,id+'.svg'),renderScene(key,data));
    await writeFile(path.join(folder,id+'-thumb.svg'),makeThumb(data));
  }
}
console.log('Wrote eight lecture art sets and the backend workbench.');

// Optional: --cover rebuilds the 1200×630 share card with Inkscape and Pillow.
if(process.argv.includes('--cover')){
  const brandDir = path.join(destination,'..','brand');
  const workbench = hero().replace(/<svg[^>]*>/, '<g>').replace('</svg>', '</g>')
    .replace(background().replaceAll('PREFIX','v2-workbench'),'');
  const cover = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="cover-paper" x2=".97" y2=".6"><stop stop-color="#f7fcf5"/><stop offset=".57" stop-color="#e7f6ec"/><stop offset="1" stop-color="#cce9db"/></linearGradient>
    <radialGradient id="fade"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></radialGradient>
    <mask id="cover-mask"><ellipse cx="890" cy="340" rx="460" ry="345" fill="url(#fade)"/></mask>
    <pattern id="cover-grid" width="68" height="33" patternUnits="userSpaceOnUse"><path d="M0 0l68 33M0 33L68 0" stroke="#78aa97" stroke-width="1" fill="none"/></pattern>
  </defs>
  <rect width="1200" height="630" fill="url(#cover-paper)"/>
  <rect width="1200" height="630" fill="url(#cover-grid)" opacity=".46" mask="url(#cover-mask)"/>
  <g font-family="Malgun Gothic, sans-serif" stroke="none">
    <g transform="translate(63,46)" fill="#265f56" stroke="#245749" stroke-width="2.5" stroke-linejoin="round">
      <path d="M1 4q10-5 20 1v22q-10-7-20-2z" fill="#6fa992"/>
      <path d="M21 5q11-6 20-1v21q-10-4-20 2z" fill="#c5e7d0"/>
    </g>
    <text x="119" y="72" font-size="27" font-weight="700" fill="#255c50">강의 노트 2</text>
    <path d="M63 104H1137" stroke="#a5cbbb" stroke-width="1.7"/>
    <text x="62" y="185" font-size="34" font-weight="700" fill="#326c5c">돌범이 풀어주는</text>
    <text x="57" y="284" font-size="96" font-weight="700" fill="#203e40">백엔드</text>
    <text x="59" y="382" font-size="96" font-weight="700" fill="#203e40">첫 실습</text>
    <rect x="65" y="404" width="72" height="5" rx="2.5" fill="#63ad8a"/>
    <rect x="61" y="427" width="134" height="162" rx="65" fill="#d2eadd"/>
    <text x="217" y="498" font-size="22" font-weight="400" fill="#467466">같은 강의 카드로 배우는</text>
    <text x="216" y="538" font-size="27" font-weight="700" fill="#23453f">FastAPI와 데이터베이스</text>
  </g>
  <g transform="translate(502 103) scale(.91)">${workbench}</g>
  </svg>`;
  const scratch=await mkdtemp(path.join(os.tmpdir(),'dolbeom-cover-'));
  const vectorFile=path.join(scratch,'cover.svg');
  try {
    await writeFile(vectorFile,cover);
    const png=path.join(brandDir,'social-preview.png');
    execFileSync(process.platform==='win32'?'inkscape.com':'inkscape', [vectorFile,'--export-filename='+png],{stdio:'pipe'});
    const composite=`from PIL import Image, ImageDraw, ImageChops
import sys
base=Image.open(sys.argv[1]).convert("RGBA")
photo=Image.open(sys.argv[2]).convert("RGBA").resize((536,688),Image.Resampling.LANCZOS)
photo=photo.crop((0,0,536,648))
mask=Image.new("L",photo.size); ImageDraw.Draw(mask).rounded_rectangle((0,0,535,647),radius=260,fill=255)
photo.putalpha(ImageChops.multiply(photo.getchannel("A"),mask))
base.alpha_composite(photo.resize((134,162),Image.Resampling.LANCZOS),(61,427))
base.convert("RGB").save(sys.argv[1],optimize=True)`;
    execFileSync(process.platform==='win32'?'python':'python3',['-c',composite,png,path.join(brandDir,'portrait-bright.png')],{stdio:'pipe'});
  } finally {
    await unlink(vectorFile);
    await rmdir(scratch);
  }
  console.log('Wrote public/brand/social-preview.png');
}
