import { sceneThumbnail } from './section-scenes.js';
export function sectionThumbnail(id, topicId) { return sceneThumbnail(topicId, String(id || '').replace(/^section-/, '')); }
