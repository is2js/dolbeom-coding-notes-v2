// Regenerate the independent, self-contained SVGs with: node scripts/generate-art.mjs
import { mkdir, mkdtemp, rmdir, unlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';
import { book, I } from '../src/backend-art-scenes.js';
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
const sage = ['#d0dfd6', '#a9bfb1', '#839e8f'];
const lessonSurface = { stops: ['#fff1de', '#fbdcba', '#f5cba8'], grid: '#c69368', returnArrow: '#5f7169' };
const introSurface = { stops: ['#f5fcf5', '#e8f5ed', '#d8ece1'], grid: '#78ac9d', returnArrow: '#a16142' };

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
  const face=rect(4,4,46,46,sage[0],5,'stroke="#455e53" stroke-width="1.5"') + letters(27,33,'{ }',21,deep,'middle');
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

function defs({ stops, grid, returnArrow }) {
  return `<defs>
    <linearGradient id="PREFIX-paper" x2=".92" y2="1"><stop stop-color="${stops[0]}"/><stop offset=".52" stop-color="${stops[1]}"/><stop offset="1" stop-color="${stops[2]}"/></linearGradient>
    <radialGradient id="PREFIX-fade"><stop offset=".15" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
    <mask id="PREFIX-mask"><rect width="760" height="550" fill="url(#PREFIX-fade)"/></mask>
    <pattern id="PREFIX-grid" width="64" height="31" patternUnits="userSpaceOnUse"><path d="M0 0l64 31M0 31L64 0" fill="none" stroke="${grid}" stroke-width="1"/></pattern>
    <filter id="PREFIX-shadow" x="-.3" y="-.5" width="1.6" height="2"><feGaussianBlur stdDeviation="4"/></filter>
    <marker id="PREFIX-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M1 1L9 5 1 9 3 5Z" fill="#2e8278"/></marker>
    <marker id="PREFIX-back" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M1 1L9 5 1 9 3 5Z" fill="${returnArrow}"/></marker>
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
function node({x,y,scale,entry},floor,compact=false) {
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
  const diagram=wires+nodes.map((n,i)=>node(n,[sage,paper,mint][i])).join('')+stamps;
  const foot=line(36,470,724,470,'#b3c7b9',1)+rect(37,497,5,17,'#62a98c',2,'stroke="none"')+
    letters(54,511,data.caption,17,deep,'start',610);
  return frame(key,data.title,data.caption,lessonMaterials(title+rule+diagram+foot));
}
function frame(key,title,desc,content,surface=lessonSurface) {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="topic-art-svg section-art-svg" viewBox="0 0 760 550" role="img" aria-labelledby="${key}-title ${key}-desc" focusable="false">
  <title id="${key}-title">${escape(title)}</title>
  <desc id="${key}-desc">${escape(desc)}</desc>
  ${defs(surface)}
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
      return line(-17,-16,18,1,amber,5)+line(-17,2,17,-15,amber,5)+box(-10,-10,20,20,0,8,night)+onTop(-7,-7,8,rect(1,1,12,12,sage[0],2,'stroke-width="1"'));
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
  for(const [i,n] of units.entries()) art+=node(n,[mint,paper,blue,mint][i],i===1);
  art+=pathShape('M434 106l23 -13h14','none','stroke="#71988b" stroke-width="1.5"')
    +ellipse(434,106,2.1,2.1,green,'stroke="none"')
    +pill(471,79,83,'FastAPI','#f8fcf0',15);
  return frame('v2-workbench','강의 카드가 서버를 거치는 길','브라우저, FastAPI, 데이터베이스, HTML 템플릿을 연결한 민트색 작업대.',art,introSurface);
}

// Shared objects use the full palette on the cover. For the lessons, translate
// the blue and ochre materials into sage while retaining their light/shadow.
function lessonMaterials(svg) {
  return svg.replace(/((?:fill|stroke|stop-color)=")#([\da-f]{6})"/gi, (paint, attr, hex) => {
    const [r,g,b] = hex.match(/../g).map(channel => parseInt(channel,16));
    if ((g >= r && g >= b && b >= r - 5) || (r < g && Math.max(g,b) < 100)) return paint;
    const gray = .213*r + .715*g + .072*b;
    const chroma = Math.min(13, gray*.4, (255-gray)*.4);
    const sageHex = [gray-chroma, gray+chroma*.32, gray-chroma*.25]
      .map(channel => Math.round(channel).toString(16).padStart(2,'0')).join('');
    return attr+'#'+sageHex+'"';
  });
}

await mkdir(destination,{recursive:true});
await writeFile(path.join(destination,'hero.svg'),hero());
for(const [topic,sections] of Object.entries(book)){
  const folder=path.join(destination,topic);
  await mkdir(folder,{recursive:true});
  for(const [id,data] of Object.entries(sections)){
    const key='v2-'+topic+'-'+id;
    await writeFile(path.join(folder,id+'.svg'),renderScene(key,data));
    await writeFile(path.join(folder,id+'-thumb.svg'),lessonMaterials(makeThumb(data)));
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
