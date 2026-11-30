import { artScene, sceneKey } from './section-scenes.js';

function lookup(id) {
  const [topic, section] = String(id || '').split('/');
  return artScene(topic, section);
}

// The original artwork files are also downloadable. External SVG images isolate
// their gradients and keyframes across the reader, presentation and zoom dialog.
export function lessonIllustration(id) {
  const scene = lookup(id);
  const href = './art/' + scene.topic + '/' + scene.section + '.svg';
  return '<svg class="topic-art-svg section-art-svg backend-scene" viewBox="0 0 760 550" aria-hidden="true" focusable="false">' +
    '<image class="backend-scene-moving" width="760" height="550" href="' + href + '"/>' +
    '<image class="backend-scene-still" width="760" height="550" href="' + href + '#still"/></svg>';
}
export function illustrationDescription(id) { return lookup(id).caption; }
export function illustrationCaption(id) { return lookup(id).title; }
export function caseIllustrationId(lessonId) { return sceneKey(lessonId, 'case'); }
export function sectionIllustrationId(section, lessonId) {
  if (section?.illustrationId) return sceneKey(section.illustrationId, 'case');
  return sceneKey(lessonId, section ? section.id : 'recap');
}
