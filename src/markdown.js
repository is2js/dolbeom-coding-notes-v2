import DOMPurify from 'dompurify';
import { courseMarked } from './course-markdown-engine.js';
import { createCommandRenderer } from './command-code.js';
const renderer = createCommandRenderer();

export function renderMarkdown(source, blocksOnly = false) {
  const html = courseMarked.parse(String(source || ''), { renderer, gfm: true });
  const clean = DOMPurify.sanitize(html, { RETURN_DOM_FRAGMENT: true, USE_PROFILES: {html:true},
    FORBID_TAGS: ['style','form','input','img','svg','iframe','object'], FORBID_ATTR: ['style'] });
  const container = document.createElement('div');
  if (blocksOnly) {
    for (const block of clean.querySelectorAll('.copyable-code')) container.append(block);
  } else {
    for (const link of clean.querySelectorAll('a[href]')) {
      if (!link.getAttribute('href').startsWith('#')) {
        link.target = '_blank'; link.rel = 'noopener noreferrer';
      }
    }
    container.append(clean);
  }
  return container.innerHTML;
}
