import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateCourse, courseMinutes, stages} from '../src/course.js';
import {courseOutcomes} from '../src/course-outcomes.js';
import {buildLessonFlow, parseLessonRoute, lessonAddress} from '../src/lesson-flow.js';
import {parsePresentationRoute, buildPresentationPages} from '../src/presentation.js';
import {renderCopyableCode} from '../src/command-code.js';
const course=JSON.parse(readFileSync(new URL('../public/data/course.json',import.meta.url)));
test('the sequel runs from 09 through 16 with unique sections',()=>{
  validateCourse(course);
  assert.deepEqual(course.lessons.map(l=>l.number),[9,10,11,12,13,14,15,16]);
  assert.deepEqual(course.lessons.map(l=>l.id),Object.keys(stages));
  assert.equal(courseOutcomes.length,5);
  assert.equal(courseMinutes(course),240);
  assert.equal(course.lessons.flatMap(buildLessonFlow).length,39);
});
test('learning and presentation round trip preserves the exact section',()=>{
  for(const lesson of course.lessons) for(const page of buildLessonFlow(lesson)) {
    assert.deepEqual(parseLessonRoute(lessonAddress(lesson.id,page.id),course),{lessonId:lesson.id,pageId:page.id});
    assert.deepEqual(parsePresentationRoute('#/present/'+lesson.id+'/'+page.id,course),{lessonId:lesson.id,pageId:page.id});
    if(page.kind==='section'){
      assert.equal(parseLessonRoute('#/lesson/'+lesson.id+'/'+page.section.id,course).pageId,page.id);
      assert.equal(parsePresentationRoute('#/present/'+lesson.id+'/'+page.section.id,course).pageId,page.id);
    }
  }
  assert.equal(buildPresentationPages(course.lessons[0])[0].id,'intro');
});
test('PowerShell commands copy individually and SQL copies as source',()=>{
  const html=renderCopyableCode('docker version\ndocker compose version','powershell');
  assert.equal((html.match(/data-copy-kind="command"/g)||[]).length,2);
  assert.match(renderCopyableCode('SELECT title FROM lessons','sql'), /data-copy-kind="block"/);
});
