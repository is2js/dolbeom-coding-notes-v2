import { book } from './backend-art-scenes.js';

// Look up only registered assets; a newly authored section uses its topic workbench.
export function artScene(topicId, sectionId = 'topic') {
  const topic = Object.hasOwn(book, topicId) ? topicId : 'alpine-cards';
  const section = Object.hasOwn(book[topic], sectionId) ? sectionId : 'topic';
  return { topic, section, ...book[topic][section] };
}

export function sceneKey(topicId, sectionId) {
  const scene = artScene(topicId, sectionId);
  return scene.topic + '/' + scene.section;
}

export function sceneThumbnail(topicId, sectionId) {
  const scene = artScene(topicId, sectionId);
  const href = './art/' + scene.topic + '/' + scene.section + '-thumb.svg';
  return '<svg viewBox="0 0 160 112" aria-hidden="true" focusable="false">' +
    '<image href="' + href + '" width="160" height="112"/></svg>';
}
