import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateCourse, readRoute, route, outcomes, stages, storagePrefix} from '../src/course.js';
import {renderCopyableCode} from '../src/command-code.js';
const course=JSON.parse(readFileSync(new URL('../public/data/course.json',import.meta.url)));
test('the sequel runs from 09 through 16 with unique sections',()=>{
  validateCourse(course);
  assert.deepEqual(course.lessons.map(l=>l.number),[9,10,11,12,13,14,15,16]);
  assert.deepEqual(course.lessons.map(l=>l.id),Object.keys(stages));
  assert.equal(outcomes.length,5);
});
test('learning and presentation round trip preserves the exact section',()=>{
  for(const lesson of course.lessons) for(const section of lesson.sections) {
    for(const page of ['present','lesson']) {
      const entry=readRoute(route(page,lesson.id,section.id),course,false);
      assert.equal(entry.page,page);assert.equal(entry.section,section);assert.equal(entry.lesson,lesson);
    }
  }
  assert.equal(readRoute('#/present/alpine-cards/intro',course,false).intro,true);
  assert.equal(readRoute('#/editor/sqlite/case',course,false).page,'home');
  assert.equal(readRoute('#/editor/sqlite/case',course,true).page,'editor');
  assert.equal(storagePrefix,'dolbeom.backend.v2.');
});
test('PowerShell commands copy individually and SQL copies as source',()=>{
  const html=renderCopyableCode('docker version\ndocker compose version','powershell');
  assert.equal((html.match(/data-copy-kind="command"/g)||[]).length,2);
  assert.match(renderCopyableCode('SELECT title FROM lessons','sql'), /data-copy-kind="block"/);
});
